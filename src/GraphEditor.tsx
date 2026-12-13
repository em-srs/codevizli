import { useState, useRef, type PointerEvent } from 'react'
import {
  ArrowCounterClockwise,
  ArrowRight,
  ArrowsLeftRight,
  Graph as GraphIcon,
  Plus,
  Shuffle,
  Trash,
} from '@phosphor-icons/react'
import {
  maxNodes,
  maxEdges,
  parseGraph,
  randomGraph,
  recordGraph,
  sampleFor,
  weighted,
  type Graph,
  type Point,
  type Lesson,
  type Step,
  type Edge,
} from './catalog'
import { Modal } from './learning'
import './graph.css'

type Props = { graph: Graph; item: Lesson; apply: (graph: Graph, play?: boolean) => void }

function PasteEdges({ graph, item, apply, close }: Props & { close: () => void }) {
  const [text, setText] = useState(
    graph.edges.map((edge) => edge.slice(0, weighted(item) ? 3 : 2).join(' ')).join(', '),
  )
  const [target, setTarget] = useState(String(graph.start))
  const [warning, setWarning] = useState('')
  function submit() {
    try {
      const next = parseGraph(item, { input: text, target }, graph.directed)
      recordGraph(item, next)
      apply(next)
      close()
    } catch (e) {
      setWarning((e as Error).message)
    }
  }
  return (
    <Modal title="Paste edge list" close={close}>
      <p>
        Use node numbers 0–7. Separate edges with commas or new lines.{' '}
        {weighted(item)
          ? 'For example, 0 1 4 connects 0 to 1 with weight 4.'
          : 'For example, 0 1 connects 0 to 1.'}
      </p>
      <textarea
        className="edge-text"
        aria-label="Edge list"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <label>
        Start node
        <input type="number" value={target} onChange={(e) => setTarget(e.target.value)} />
      </label>
      {warning && (
        <p role="alert" className="error">
          {warning}
        </p>
      )}
      <button className="primary mt-4" onClick={submit}>
        Apply edges
      </button>
    </Modal>
  )
}

function freeEdge({ positions, edges, directed }: Graph): Edge | undefined {
  for (const from of positions.keys())
    for (const to of positions.keys()) {
      if (
        from !== to &&
        !edges.some(([a, b]) => (a === from && b === to) || (!directed && a === to && b === from))
      )
        return [from, to, 1]
    }
}

function Weight({
  value,
  index,
  minimum,
  change,
}: {
  value: number
  index: number
  minimum: number
  change: (n: number) => void
}) {
  const [draft, setDraft] = useState<string>()
  return (
    <input
      type="number"
      aria-label={'Weight ' + (index + 1)}
      min={minimum}
      max={99}
      value={draft ?? value}
      onChange={(e) => {
        setDraft(e.target.value)
        if (e.target.value && e.target.validity.valid) change(e.target.valueAsNumber)
      }}
      onBlur={() => setDraft(undefined)}
      required
    />
  )
}

export function GraphEditor({ graph, item, apply, error }: Props & { error: string }) {
  const [paste, setPaste] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const { positions, edges, directed, start } = graph
  const hasWeight = weighted(item)
  const next = freeEdge(graph)
  const options = positions.map((_, i) => (
    <option key={i} value={i}>
      {i}
    </option>
  ))
  function edit(row: number, col: number, value: number) {
    const copy = structuredClone(edges)
    copy[row][col] = value
    apply({ ...graph, edges: copy })
  }
  return (
    <div className="graph-editor">
      <div className="flex items-center justify-between mb-3">
        <h2>Graph editor</h2>
        <button className="button" onClick={() => apply(randomGraph(directed, hasWeight))}>
          <Shuffle />
          Randomize
        </button>
      </div>
      <div className="segments">
        {[true, false].map((d) => (
          <button
            key={String(d)}
            aria-pressed={d === directed}
            className={d === directed ? 'selected' : ''}
            onClick={() => apply({ ...graph, directed: d })}
          >
            {d ? 'Directed' : 'Undirected'}
          </button>
        ))}
      </div>
      <label className="start-node">
        Start node
        <select value={start} onChange={(e) => apply({ ...graph, start: Number(e.target.value) })}>
          {options}
        </select>
      </label>
      <div className="flex items-center justify-between mt-3 mb-1">
        <b>Edges ({edges.length})</b>
        <button className="text-link" onClick={() => setPaste(true)}>
          Paste list
        </button>
      </div>
      <div className={'edge-list ' + (hasWeight ? 'weighted' : '')} ref={list}>
        <div className="edge-row edge-head">
          <span>From</span>
          <span />
          <span>To</span>
          {hasWeight && <span>Weight</span>}
        </div>
        {edges.map(([from, to, w], i) => (
          <div className="edge-row" key={i + '-' + from + '-' + to}>
            <select
              aria-label={'From ' + (i + 1)}
              value={from}
              onChange={(e) => edit(i, 0, Number(e.target.value))}
            >
              {options}
            </select>
            {directed ? <ArrowRight /> : <ArrowsLeftRight />}
            <select
              aria-label={'To ' + (i + 1)}
              value={to}
              onChange={(e) => edit(i, 1, Number(e.target.value))}
            >
              {options}
            </select>
            {hasWeight && (
              <Weight
                index={i}
                value={w}
                minimum={item.run === 'dijkstra' ? 0 : -99}
                change={(value) => edit(i, 2, value)}
              />
            )}
            <button
              aria-label={'Remove edge ' + (i + 1)}
              className="icon"
              onClick={() => apply({ ...graph, edges: edges.filter((_, j) => j !== i) })}
            >
              <Trash />
            </button>
          </div>
        ))}
        {!edges.length && <p className="my-3">Drag between two nodes to add an edge.</p>}
      </div>
      <button
        className="button my-2"
        disabled={!next || edges.length >= maxEdges}
        onClick={() => {
          if (next) apply({ ...graph, edges: [...edges, next] })
          requestAnimationFrame(() => list.current?.scrollTo(0, list.current.scrollHeight))
        }}
      >
        <Plus />
        Add edge
      </button>
      {error && (
        <p className="error mb-2" role="alert">
          {error}
        </p>
      )}
      <button className="primary" onClick={() => apply(graph, true)}>
        Visualize <ArrowRight />
      </button>
      {paste && <PasteEdges {...{ graph, item, apply }} close={() => setPaste(false)} />}
    </div>
  )
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
function atPointer(e: PointerEvent<SVGSVGElement>) {
  return new DOMPoint(e.clientX, e.clientY).matrixTransform(e.currentTarget.getScreenCTM()!.inverse())
}

function EdgePath({
  graph,
  edge,
  step,
  hasWeight,
}: {
  graph: Graph
  edge: Edge
  step: Step
  hasWeight: boolean
}) {
  const [from, to, w] = edge
  const a = graph.positions[from],
    b = graph.positions[to]
  const [u, v] =
    step.active.length === 2
      ? step.active
      : step.pending?.at(-1) === step.active[0]
        ? (step.pending?.slice(-2) ?? [])
        : []
  const hot = (u === from && v === to) || (!graph.directed && v === from && u === to)
  const offset = graph.edges.some(([s, t]) => s === to && t === from) ? 40 : 0
  const length = distance(a, b)
  const x = (a.x + b.x) / 2 - ((b.y - a.y) * offset) / length
  const y = (a.y + b.y) / 2 + ((b.x - a.x) * offset) / length
  const end = Math.atan2(y - b.y, x - b.x)
  const path = ['M', a.x, a.y, 'Q', x, y, b.x + Math.cos(end) * 26, b.y + Math.sin(end) * 26].join(' ')
  return (
    <g>
      <path
        d={path}
        fill="none"
        stroke={hot ? 'var(--accent)' : 'var(--muted)'}
        strokeWidth={hot ? 3 : 2}
        markerEnd={graph.directed ? 'url(#arrow)' : undefined}
      />
      {hasWeight && (
        <text x={(a.x + b.x + 2 * x) / 4} y={(a.y + b.y + 2 * y) / 4 + 5} className="edge-weight">
          {w}
        </text>
      )}
    </g>
  )
}

export function GraphCanvas({ graph, item, apply, step }: Props & { step: Step }) {
  const { positions, edges, start } = graph
  const [selection, select] = useState<{ graph: Graph; node: number }>()
  const selected = selection?.graph === graph ? selection.node : undefined
  const drag = useRef<{ from: number; point: Point } | null>(null)
  const preview = useRef<SVGLineElement>(null)
  const hit = (p: Point) => positions.findIndex((a) => distance(p, a) < 30)
  function addNode(p?: Point) {
    if (positions.length >= maxNodes) return
    const space = (p: Point) => Math.min(...positions.map((a) => distance(a, p)))
    const slots = Array.from({ length: 28 }, (_, i) => ({
      x: 46 + (i % 7) * 88,
      y: 43 + Math.floor(i / 7) * 74,
    }))
    const point = p
      ? { x: Math.max(32, Math.min(588, p.x)), y: Math.max(35, Math.min(263, p.y)) }
      : slots.sort((a, b) => space(b) - space(a))[0]
    if (space(point) >= 68) apply({ ...graph, positions: [...positions, point] })
  }
  function removeNode(n: number) {
    const shift = (i: number) => (i > n ? i - 1 : i)
    apply({
      ...graph,
      positions: positions.filter((_, i) => i !== n),
      start: start === n ? 0 : shift(start),
      edges: edges.filter(([u, v]) => u !== n && v !== n).map(([u, v, w]) => [shift(u), shift(v), w]),
    })
  }
  function connect(from: number, to: number) {
    select(undefined)
    apply({ ...graph, edges: [...edges, [from, to, 1]] })
  }
  function pick(node: number) {
    if (selected === undefined) select({ graph, node })
    else if (node === selected) select(undefined)
    else connect(selected, node)
  }
  function cancel() {
    drag.current = null
    preview.current?.setAttribute('visibility', 'hidden')
  }
  return (
    <>
      <div className="panel-head graph-head">
        <h2>
          <GraphIcon />
          {positions.length} nodes · {edges.length} edges
        </h2>
        <div className="flex">
          <button className="button" disabled={positions.length >= maxNodes} onClick={() => addNode()}>
            <Plus />
            Add node
          </button>
          <button
            className="icon"
            title="Restore sample"
            aria-label="Restore sample"
            onClick={() => apply(parseGraph(item, sampleFor(item)))}
          >
            <ArrowCounterClockwise />
          </button>
        </div>
      </div>
      <div className="canvas">
        <div className="network">
          <div className="graph-hint">
            {selected === undefined ? (
              positions.length < maxNodes ? (
                'Click empty space to add a node. Drag between nodes to connect.'
              ) : (
                '8 nodes maximum. Select a node to remove it or drag to connect.'
              )
            ) : (
              <>
                Node {selected}
                <button className="text-link" onClick={() => apply({ ...graph, start: selected })}>
                  Set start
                </button>
                <button
                  className="text-link"
                  disabled={positions.length < 2}
                  onClick={() => removeNode(selected)}
                >
                  Remove
                </button>
                <button onClick={() => select(undefined)}>Cancel</button>
              </>
            )}
          </div>
          <svg
            viewBox="0 0 620 320"
            aria-label="Editable graph"
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return
              const point = atPointer(e)
              drag.current = { from: hit(point), point }
              e.currentTarget.setPointerCapture(e.pointerId)
            }}
            onPointerMove={(e) => {
              const d = drag.current,
                line = preview.current
              if (!e.isPrimary || !d || d.from < 0 || !line) return
              const p = atPointer(e),
                a = positions[d.from]
              line.setAttribute('x1', String(a.x))
              line.setAttribute('y1', String(a.y))
              line.setAttribute('x2', String(p.x))
              line.setAttribute('y2', String(p.y))
              line.setAttribute('visibility', 'visible')
            }}
            onPointerCancel={cancel}
            onPointerUp={(e) => {
              const d = drag.current
              if (!e.isPrimary || !d) return
              cancel()
              const point = atPointer(e),
                to = hit(point)
              if (d.from >= 0 && to >= 0) {
                if (to === d.from) pick(to)
                else connect(d.from, to)
              } else if (d.from < 0 && distance(d.point, point) < 10) {
                if (selected !== undefined) select(undefined)
                else addNode(point)
              }
            }}
          >
            <defs>
              <marker
                id="arrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M0 0 L10 5 0 10Z" fill="context-stroke" />
              </marker>
            </defs>
            {edges.map((edge, i) => (
              <EdgePath key={i} {...{ edge, step, graph }} hasWeight={weighted(item)} />
            ))}
            <line
              ref={preview}
              visibility="hidden"
              stroke="var(--accent)"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
            {positions.map(({ x, y }, i) => {
              const active = step.active.includes(i)
              return (
                <g
                  key={i}
                  role="button"
                  tabIndex={0}
                  aria-label={'Node ' + i + (i === start ? ', start' : '')}
                  aria-pressed={selected === i}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      e.stopPropagation()
                      pick(i)
                    }
                  }}
                >
                  {selected === i && (
                    <circle
                      cx={x}
                      cy={y}
                      r={30}
                      fill="none"
                      stroke="var(--accent)"
                      strokeDasharray="5 3"
                      strokeWidth="2"
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={23}
                    fill={active ? 'var(--accent)' : 'var(--soft)'}
                    stroke={active || step.values.includes(i) ? 'var(--accent)' : 'var(--muted)'}
                    strokeWidth={2}
                  />
                  <text x={x} y={y + 6} fill={active ? 'var(--ink)' : 'var(--text)'}>
                    {i}
                  </text>
                  {step.distances && (
                    <text x={x} y={y + 43} className="edge-weight">
                      {step.distances[i] === Infinity ? '∞' : step.distances[i]}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
          <p>
            {step.distances
              ? 'Distances from node ' + start
              : step.pending
                ? (item.run === 'dfs' ? 'Call stack' : 'Queue') +
                  ' · ' +
                  (step.pending.join(' → ') || 'Empty')
                : 'Start node · ' + start}
          </p>
        </div>
      </div>
    </>
  )
}
