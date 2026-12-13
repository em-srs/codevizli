import { useState } from 'react'
import {
  ArrowUp,
  CaretDown,
  ChartBar,
  CornersIn,
  CornersOut,
  SquaresFour,
  BracketsSquare,
  Lightning,
} from '@phosphor-icons/react'
import type { Frame, Row } from './model'

export function display(value: unknown): string {
  if (typeof value === 'bigint') return String(value)
  if (Array.isArray(value)) return '[' + value.map(display).join(', ') + ']'
  if (typeof value === 'object' && value !== null) {
    return JSON.stringify(value, (_, v) => (typeof v === 'bigint' ? String(v) : v))
  }
  return String(value)
}

function Table({ columns, rows }: { columns: string[]; rows: Row[] }) {
  if (!columns.length) return <p className="m-auto">Statement completed</p>
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((col, i) => (
              <th key={i}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {columns.map((col, j) => (
                <td key={j}>{display(row[col])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Variables({ frame, previous }: { frame?: Frame; previous?: Frame }) {
  if (!frame) return null
  const entries = Object.entries(frame.variables).sort(
    (a, b) => Number(Array.isArray(a[1])) - Number(Array.isArray(b[1])),
  )
  if (!entries.length) return <p className="subtle">No variables in this scope</p>
  return (
    <div className="flex flex-wrap gap-2.5">
      {entries.map(([key, value]) => {
        const changed = previous && display(previous.variables[key]) !== display(value)
        return (
          <div key={key} className={'variable' + (changed ? ' changed' : '')}>
            <span>{key}</span>
            <b>=</b>
            <span>{display(value)}</span>
          </div>
        )
      })}
    </div>
  )
}

export function ArrayView({
  values,
  cells,
  pointers,
  changed,
  excluded = [],
}: {
  values: unknown[]
  cells: boolean
  pointers: Map<number, string>
  changed: number[]
  excluded?: number[]
}) {
  const numeric = values.every((v) => typeof v === 'number' && Number.isFinite(v) && v >= 0)
  const bars = numeric && !cells
  const peak = numeric ? Math.max(1, ...values.map((n) => Math.abs(Number(n)))) : 1
  if (!values.length) return <p className="m-auto subtle">Empty array</p>
  return (
    <div className="plot-scroll">
      <div className={'plot ' + (bars ? '' : 'cells')} style={{ minWidth: values.length * 45 }}>
        {values.map((v, i) => {
          const pointer = pointers.get(i)
          const active = pointer || changed.includes(i)
          return (
            <div
              key={i}
              className={'column' + (active ? ' active' : excluded.includes(i) ? ' excluded' : '')}
            >
              {bars && (
                <div
                  className="bar"
                  style={{ transform: 'scaleY(' + Math.max(0.025, Math.abs(Number(v)) / peak) + ')' }}
                />
              )}
              <div
                className="value"
                title={display(v)}
                style={
                  bars ? { bottom: Math.max(2.5, (Math.abs(Number(v)) / peak) * 100) + '%' } : undefined
                }
              >
                {display(v)}
              </div>
              <span className="index">{i}</span>
              {pointer && (
                <span className="pointer">
                  <ArrowUp size={17} weight="bold" />
                  {pointer}
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function focusFor(source: string, name: string, vars: Row) {
  const pointers = new Map<number, string>()
  const matches = source.matchAll(/([\w$]+)\s*\[\s*(\w+)\s*([+-]\s*\d+)?\s*\]/g)
  for (const [, array, index, offset] of matches) {
    if (array !== name) continue
    const base = vars[index] ?? Number(index)
    if (typeof base === 'number' && Number.isInteger(base)) {
      const delta = offset?.replace(/\s/g, '') ?? ''
      pointers.set(base + Number(delta), index + delta)
    }
  }
  return pointers
}

type Props = {
  frame?: Frame
  phases?: Frame[]
  seek: (index: number) => void
  previous?: Frame
  source: string
  expanded: boolean
  expand: () => void
  message: string
  busy: boolean
}

export default function Display({
  frame,
  previous,
  source,
  expanded,
  expand,
  message,
  busy,
  phases,
  seek,
}: Props) {
  const [cells, setCells] = useState(false)
  const [watch, setWatch] = useState('')
  const vars = frame?.variables ?? {}
  const arrays = Object.keys(vars).filter((k) => Array.isArray(vars[k]))
  const name = arrays.includes(watch) ? watch : arrays[0]
  const array = (name ? vars[name] : []) as unknown[]
  const values = array.slice(0, 256)
  const pointers = focusFor(source, name, vars)
  const before = previous?.variables[name]
  const changed = Array.isArray(before)
    ? values.flatMap((v, i) => (display(v) !== display(before[i]) ? [i] : []))
    : []
  const [a, b] = [...pointers.keys()]
  const comparison =
    b !== undefined && /[<>]|[!=]=|\bis\b/.test(source) && !changed.length && a in values && b in values
  let note = frame?.note ?? (source.trim() || 'Execution step')
  if (comparison)
    note =
      'Comparing ' +
      name +
      '[' +
      a +
      '] (' +
      display(values[a]) +
      ') and ' +
      name +
      '[' +
      b +
      '] (' +
      display(values[b]) +
      ')'
  else if (changed.length)
    note =
      'Updated ' +
      changed
        .slice(0, 4)
        .map((i) => name + '[' + i + '] to ' + display(values[i]))
        .join(', ')
  const matrix = values.length > 0 && values.every(Array.isArray)
  const canChart = values.length > 0 && values.every((v) => typeof v === 'number' && v >= 0)
  return (
    <section className="surface stage">
      <div className="panel-head">
        <h2>
          <ChartBar size={20} />
          Visualization
        </h2>
        <div className="flex items-center gap-3">
          {canChart && (
            <div className="segments">
              <button
                className={!cells ? 'selected' : ''}
                aria-label="Bar chart"
                title="Bar chart"
                onClick={() => setCells(false)}
              >
                <ChartBar weight="fill" />
              </button>
              <button
                className={cells ? 'selected' : ''}
                aria-label="Array cells"
                title="Array cells"
                onClick={() => setCells(true)}
              >
                <SquaresFour weight="bold" />
              </button>
            </div>
          )}
          <button
            className="icon"
            onClick={expand}
            aria-label={expanded ? 'Collapse visualization' : 'Expand visualization'}
            title="Toggle expanded view"
          >
            {expanded ? <CornersIn /> : <CornersOut />}
          </button>
        </div>
      </div>
      {phases && phases.length > 1 && (
        <div className="phase-list">
          {phases.map((phase, i) => (
            <button key={i} aria-pressed={frame === phase} onClick={() => seek(i)}>
              {phase.note?.split(' · ')[0]}
            </button>
          ))}
        </div>
      )}
      <div className="canvas">
        {!frame ? (
          <div className={'m-auto text-center subtle p-4 ' + (busy ? 'animate-pulse' : '')}>
            {message}
          </div>
        ) : frame.table ? (
          <Table {...frame.table} />
        ) : name ? (
          <>
            <label className="watch flex items-center gap-2">
              <BracketsSquare size={17} />
              {name}
              <span>
                {array.length} items{array.length > values.length && ' · first 256 shown'}
              </span>
              {arrays.length > 1 && <CaretDown size={13} />}
              <select aria-label="Watch array" value={name} onChange={(e) => setWatch(e.target.value)}>
                {arrays.map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            {matrix ? (
              <Table
                columns={Array.from(
                  { length: Math.min(256, Math.max(...values.map((v) => v.length))) },
                  (_, i) => String(i),
                )}
                rows={values.map((row) => ({ ...row }))}
              />
            ) : (
              <ArrayView values={values} cells={cells} pointers={pointers} changed={changed} />
            )}
          </>
        ) : (
          <div className="scalar">
            {frame.stack.length > 1 && <p>{frame.stack.join(' → ')}</p>}
            {Object.keys(vars).length ? (
              <Variables frame={frame} previous={previous} />
            ) : (
              <pre>{frame.output || source}</pre>
            )}
          </div>
        )}
      </div>
      {frame && (
        <div className="explanation">
          <Lightning size={17} weight="fill" />
          <strong>Line {frame.line}</strong>
          <span title={note}>{note}</span>
        </div>
      )}
    </section>
  )
}
