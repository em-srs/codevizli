import { packages } from '@babel/standalone'
import type { NodePath } from '@babel/core'
import {
  newQuickJSWASMModuleFromVariant,
  newVariant,
  RELEASE_SYNC,
  shouldInterruptAfterDeadline,
} from 'quickjs-emscripten'
import wasmLocation from '@jitl/quickjs-wasmfile-release-sync/wasm?url'
import type { Frame, Job, Result } from './model'

const { types: t, parser, traverse, generator } = packages

// Read each binding lazily so a variable in its temporal dead zone can be skipped.
function snapshot(path: NodePath) {
  const bindings = Object.values(path.scope.getAllBindings())
    .filter((binding) => binding.kind !== 'hoisted' && !binding.path.isFunction())
    .sort((a, b) => b.scope.uid - a.scope.uid)
  const reads = bindings.map(({ identifier }) =>
    t.arrayExpression([
      t.stringLiteral(identifier.name),
      t.arrowFunctionExpression([], t.identifier(identifier.name)),
    ]),
  )
  return t.callExpression(t.identifier('__srsRecord'), [
    t.numericLiteral(path.node.loc!.start.line),
    t.arrayExpression(reads),
  ])
}

function instrument(code: string) {
  const tree = parser.parse(code, { sourceType: 'script' })
  traverse.default(tree, {
    Function: {
      enter(path) {
        if (path.node.loc && path.isArrowFunctionExpression() && !t.isBlockStatement(path.node.body)) {
          const statement = t.returnStatement(path.node.body)
          statement.loc = path.node.body.loc
          path.node.body = t.blockStatement([statement])
        }
      },
      exit(path) {
        const fn = path.node
        if (!fn.loc || !t.isBlockStatement(fn.body)) return
        if (fn.async || fn.generator) throw Error('Use synchronous functions for tracing.')
        const parent = path.parent
        const name =
          ('id' in fn && fn.id?.name) ||
          (t.isVariableDeclarator(parent) && t.isIdentifier(parent.id) && parent.id.name) ||
          ('key' in fn && t.isIdentifier(fn.key) && fn.key.name) ||
          'anonymous'
        const enter = t.expressionStatement(
          t.callExpression(t.identifier('__srsEnter'), [t.stringLiteral(name)]),
        )
        const leave = t.expressionStatement(t.callExpression(t.identifier('__srsLeave'), []))
        fn.body.body = [
          enter,
          t.tryStatement(t.blockStatement(fn.body.body), null, t.blockStatement([leave])),
        ]
      },
    },
    IfStatement: {
      exit(path) {
        path.node.test = t.sequenceExpression([snapshot(path), path.node.test])
      },
    },
    ForStatement: {
      exit(path) {
        if (path.node.test) path.node.test = t.sequenceExpression([snapshot(path), path.node.test])
      },
    },
    WhileStatement: {
      exit(path) {
        path.node.test = t.sequenceExpression([snapshot(path), path.node.test])
      },
    },
    Statement: {
      exit(path) {
        if (!path.node.loc) return
        if (path.isReturnStatement() || path.isThrowStatement()) {
          path.insertBefore(t.expressionStatement(snapshot(path)))
        } else if (
          path.isExpressionStatement() ||
          (path.isVariableDeclaration() && path.listKey === 'body')
        ) {
          path.insertAfter(t.expressionStatement(snapshot(path)))
        }
      },
    },
  })
  return generator.default(tree).code
}

export async function execute(job: Job, ready: () => void): Promise<Result> {
  const engine = await newQuickJSWASMModuleFromVariant(newVariant(RELEASE_SYNC, { wasmLocation }))
  ready()
  const code = instrument(job.code)
  const vm = engine.newContext()
  const frames: Frame[] = []
  try {
    vm.runtime.setMemoryLimit(48 * 1024 * 1024)
    vm.runtime.setInterruptHandler(shouldInterruptAfterDeadline(Date.now() + 4500))
    const emit = vm.newFunction('emit', (value) => {
      frames.push(JSON.parse(vm.getString(value)))
    })
    vm.setProp(vm.global, '__send', emit)
    emit.dispose()
    const runtime = `
      const {record:__srsRecord, enter:__srsEnter, leave:__srsLeave, console, prompt} = ((send) => {
        const stack = ['global'];
        const lines = ${JSON.stringify(job.input.split('\n'))};
        let size = 0, count = 0, output = '';
        function format(x) {
          return typeof x === 'string' ? x : JSON.stringify(x) ?? String(x);
        }
        function record(line, reads) {
          const variables = Object.create(null);
          for (const [key, read] of reads) {
            try {
              const value = read();
              if (typeof value === 'function') continue;
              try {
                variables[key] = JSON.parse(JSON.stringify(value));
              } catch { variables[key] = String(value); }
            } catch { /* uninitialized binding */ }
          }
          const frame = JSON.stringify({line, stack, variables, output});
          size += frame.length;
          if (++count > 5000 || size > 4_000_000) throw Error('Trace limit reached');
          send(frame);
        }
        function log(...args) {
          output += args.map(format).join(' ') + '\\n';
          if (output.length > 16000) throw Error('Output limit reached');
        }
        return {record, enter: name => stack.push(name), leave: () => stack.pop(),
          console: {log, warn: log, error: log, info: log}, prompt: () => lines.shift() ?? null};
      })(globalThis.__send);
      delete globalThis.__send;
    `
    const result = vm.evalCode(runtime + code)
    if (result.error) {
      const error = vm.dump(result.error)
      result.error.dispose()
      return { frames, error: error?.message ?? String(error) }
    }
    result.value.dispose()
    return { frames }
  } finally {
    vm.dispose()
  }
}
