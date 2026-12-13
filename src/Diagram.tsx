import { CrownSimple, ArrowRight, ArrowBendUpLeft } from '@phosphor-icons/react'
import type { Recording, Step, Lesson, Tree } from './catalog'
import { ArrayView } from './Display'

function BalancedTree({ step }: { step: Step }) {
  if (!step.root) return <p className="m-auto">Empty tree</p>
  const nodes: { node: Tree; x: number; y: number; parent: Tree | null }[] = []
  function visit(node: Tree | null, parent: Tree | null, level: number) {
    if (!node) return
    visit(node.left, node, level + 1)
    nodes.push({ node, x: 35 + nodes.length * 58, y: 37 + level * 65, parent })
    visit(node.right, node, level + 1)
  }
  visit(step.root, null, 0)
  return (
    <svg
      className="tree-view"
      viewBox={'0 0 ' + (nodes.length * 58 + 12) + ' ' + (Math.max(...nodes.map((p) => p.y)) + 35)}
    >
      {nodes.map(({ node, parent, x, y }) => {
        const prev = nodes.find((n) => n.node === parent)
        return (
          prev && (
            <line
              key={node.value}
              x1={prev.x}
              y1={prev.y}
              x2={x}
              y2={y}
              stroke="var(--muted)"
              strokeWidth="2"
            />
          )
        )
      })}
      {nodes.map(({ node, x, y }) => (
        <g key={node.value}>
          <circle
            cx={x}
            cy={y}
            r="24"
            fill={node.red ? '#ba3846' : '#17191e'}
            stroke={step.active.includes(node.value) ? 'var(--accent)' : '#9097aa'}
            strokeWidth={step.active.includes(node.value) ? 3 : 1}
          />
          <text x={x} y={y + 5} fill="white">
            {node.value}
          </text>
        </g>
      ))}
    </svg>
  )
}

export function Diagram({
  item,
  step,
  recording,
  cells,
}: {
  item: Lesson
  step: Step
  recording: Recording
  cells: boolean
}) {
  const { values, active } = step
  if (item.run === 'redBlackTree') return <BalancedTree step={step} />
  if (item.run === 'queens') {
    const n = recording.size
    return (
      <div className="chessboard" style={{ gridTemplateColumns: 'repeat(' + n + ',1fr)' }}>
        {Array.from({ length: n * n }, (_, i) => {
          const r = Math.floor(i / n),
            c = i % n
          const current = r === active[0] && c === active[1]
          return (
            <div
              key={i}
              className={
                current ? (step.conflict ? 'unsafe' : 'safe') : (r + c) % 2 ? 'dark-square' : ''
              }
            >
              {(values[r] === c || current) && <CrownSimple weight="fill" />}
            </div>
          )
        })}
      </div>
    )
  }
  if (step.buckets)
    return (
      <div className="buckets">
        {step.buckets.map((bucket, i) => (
          <div key={i}>
            <b className={active.includes(i) ? 'hot' : ''}>{i}</b>
            <ArrowRight />
            {bucket.map((pair) => (
              <span key={pair.key}>
                {pair.key} × {pair.count}
              </span>
            ))}
          </div>
        ))}
      </div>
    )
  if (item.category === 'data-structure' || item.run === 'fibonacci') {
    const isStack = item.run === 'stack' || item.run === 'fibonacci'
    return (
      <div className="chain-wrap">
        <div className={'chain ' + (isStack ? 'vertical' : '')}>
          {!values.length && <p>Empty</p>}
          {values.map((value, i) => (
            <div key={i}>
              {i > 0 && !isStack && <ArrowRight />}
              <b className={active.includes(i) ? 'hot' : ''}>
                {item.run === 'fibonacci' ? 'F(' + value + ')' : value}
              </b>
            </div>
          ))}
          {values.length > 0 && item.run === 'circularList' && (
            <span className="flex items-center gap-1">
              <ArrowBendUpLeft />
              Head
            </span>
          )}
        </div>
        <p>{isStack ? 'Top of stack first' : item.run === 'queue' ? 'Front → Back' : 'Head → Tail'}</p>
      </div>
    )
  }
  const excluded = values.flatMap((_, i) =>
    i < (step.start ?? 0) || i > (step.end ?? values.length - 1) ? [i] : [],
  )
  return (
    <ArrayView
      values={values}
      pointers={new Map(step.pivot === undefined ? [] : [[step.pivot, 'pivot']])}
      cells={cells}
      changed={active}
      excluded={excluded}
    />
  )
}
