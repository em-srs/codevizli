import { useState, useEffect, useRef } from 'react'
import {
  BookOpen,
  Buildings,
  CaretRight,
  ChartLine,
  CheckCircle,
  Code,
  Copy,
  Database,
  Eye,
  Funnel,
  GraduationCap,
  ListNumbers,
  Play,
  ShoppingCart,
  SortAscending,
  Square,
  Table,
  Target,
  TreeStructure,
} from '@phosphor-icons/react'
import { datasets } from './datasets'
import type { Job, Frame, Result } from './model'
import { Modal } from './learning'
import Player from './Player'
import Editor from './Editor'
import './sql.css'

type Props = {
  job: Job
  result: Result
  choose: (job: Job) => void
  update: (job: Job) => void
  index: number
  playing: boolean
  speed: number
  setSpeed: (speed: number) => void
  seek: (i: number) => void
  play: () => void
  onRun: () => void
  busy: boolean
  message: string
}

const stages: Record<string, [typeof Table, string, string]> = {
  FROM: [
    Table,
    'Source rows',
    'Start with the rows in the source table. Each row is a candidate for the result.',
  ],
  JOIN: [
    TreeStructure,
    'Combine tables',
    'Match rows using the join condition. A row can appear more than once if it has several matches.',
  ],
  WHERE: [
    Funnel,
    'Filter rows',
    'Keep rows where the condition is true. False and unknown conditions drop the row.',
  ],
  'GROUP BY': [
    ListNumbers,
    'Group rows',
    'Collect matching keys and calculate the selected values for each group.',
  ],
  HAVING: [Funnel, 'Filter groups', 'Keep only groups that pass the condition after aggregation.'],
  SELECT: [
    Eye,
    'Choose columns',
    'Evaluate the selected expressions and keep the requested columns. DISTINCT removes duplicate results.',
  ],
  'ORDER BY': [
    SortAscending,
    'Sort rows',
    'Arrange the rows by the specified keys. DESC puts higher values first.',
  ],
  LIMIT: [ListNumbers, 'Slice rows', 'Skip the offset and keep up to the requested number of rows.'],
  Before: [
    Database,
    'Initial state',
    'Inspect the source table or schema before applying the statement.',
  ],
  Result: [
    CheckCircle,
    'Final result',
    'PostgreSQL ran the original query. This is the result returned to the client.',
  ],
}
function valueText(value: unknown) {
  if (value === null) return 'NULL'
  if (value instanceof Date) return value.toISOString()
  if (typeof value === 'object')
    return JSON.stringify(value, (_, v) => (typeof v === 'bigint' ? String(v) : v))
  return String(value)
}
function ResultsTable({ table }: { table: NonNullable<Frame['table']> }) {
  const { columns, rows } = table
  return (
    <div className="sql-grid-scroll">
      <table>
        <thead>
          <tr>
            <th>#</th>
            {columns.map((col) => (
              <th key={col}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td>{i + 1}</td>
              {columns.map((col) => (
                <td
                  key={col}
                  className={
                    row[col] == null ? 'is-null' : typeof row[col] === 'number' ? 'numeric' : ''
                  }
                >
                  {valueText(row[col])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <p className="p-5">No rows match this query.</p>}
    </div>
  )
}

function PhaseInfo({ frames, index }: { frames: Frame[]; index: number }) {
  const frame = frames[index],
    label = frame.phase!
  const [Icon, title, description] = stages[label]
  const columns = frame.table!.columns.length
  const count = frame.count!
  const removed = (frames[index - 1]?.count ?? count) - count
  const summary =
    label === 'Result'
      ? columns
        ? frame.schemaPreview
          ? 'Table definition changed · ' + count + ' public columns'
          : 'Query complete · ' + count + (count === 1 ? ' row returned' : ' rows returned')
        : 'Statement complete · ' + count + ' rows affected'
      : label === 'WHERE' || label === 'HAVING'
        ? 'Kept ' + count + ' of ' + frames[index - 1].count + ' rows · ' + removed + ' removed'
        : title + ' · ' + count + (count === 1 ? ' row' : ' rows')
  return (
    <section className="phase-info" data-phase={label} aria-live="polite">
      <div>
        <Icon />
        <div>
          <small>
            Step {index + 1} of {frames.length}
          </small>
          <b>{label}</b>
          <span>{title}</span>
        </div>
      </div>
      <div>
        <small>What’s happening</small>
        <strong>{summary}</strong>
        <p>
          {frame.schemaPreview && label === 'Result'
            ? 'The table shows the updated schema. Choose Before to compare the column definitions.'
            : description}
        </p>
      </div>
      <div>
        <span>
          <b>{count}</b> rows
        </span>
        <span>
          <b>{columns}</b> columns
        </span>
      </div>
    </section>
  )
}

function Execution({ result, index, seek, playing, speed, setSpeed, play, message, busy }: Props) {
  const { frames, schema, error } = result
  const [timeline, setTimeline] = useState(true)
  const [view, setView] = useState('Table')
  const active = useRef<HTMLButtonElement>(null)
  const frame = frames[index]
  const plan = frames.at(-1)?.output.split('Query plan\n')[1]
  useEffect(() => {
    const button = active.current
    const strip = button?.parentElement
    if (strip && button)
      strip.scrollLeft = button.offsetLeft - (strip.clientWidth - button.clientWidth) / 2
  }, [index, frames])
  useEffect(() => {
    setView('Table')
  }, [frames])
  if (!frame)
    return (
      <section className="sql-status" role={error ? 'alert' : 'status'}>
        <Database size={32} />
        <p className={error ? 'error' : ''}>{message}</p>
        {busy && <progress aria-label="Running SQL" />}
        {!busy && !error && <span>Use Ctrl + Enter to run one PostgreSQL statement.</span>}
      </section>
    )
  const table =
    view === 'Schema'
      ? { columns: ['table_name', 'column_name', 'data_type'], rows: schema ?? [] }
      : frame.table!
  return (
    <section className="sql-execution">
      <div className="sql-pipeline" aria-label="Query phases">
        {frames.map((f, i) => {
          const Icon = stages[f.phase!][0]
          return (
            <button
              key={i}
              ref={i === index ? active : null}
              data-phase={f.phase}
              aria-pressed={i === index}
              onClick={() => seek(i)}
            >
              {i < index ? <CheckCircle /> : <Icon />}
              {f.phase}
              {i < frames.length - 1 && <CaretRight />}
            </button>
          )
        })}
      </div>
      <div className="sql-controls">
        <Player
          unit="Phase"
          count={frames.length}
          {...{ index, playing, speed, setSpeed, play, seek }}
        />
        <div className="sql-switch">
          <button aria-pressed={timeline} onClick={() => setTimeline(!timeline)}>
            <ChartLine />
            Timeline
          </button>
          {['Table', 'Schema', ...(plan ? ['Plan'] : [])].map((v) => (
            <button key={v} aria-pressed={view === v} onClick={() => setView(v)}>
              {v === 'Table' ? <Table /> : v === 'Schema' ? <Database /> : <TreeStructure />}
              {v}
            </button>
          ))}
        </div>
      </div>
      <PhaseInfo {...{ frames, index }} />
      <div className="sql-results">
        {timeline && (
          <div className="sql-timeline">
            <small>Execution order</small>
            {frames.map((f, i) => {
              const diff = f.count! - (frames[i - 1]?.count ?? f.count!)
              return (
                <button key={i} aria-pressed={index === i} data-phase={f.phase} onClick={() => seek(i)}>
                  <span>{i + 1}</span>
                  <div>
                    {f.phase}
                    <p>
                      {f.count} rows{' '}
                      {diff !== 0 && f.phase !== 'Result' && (
                        <em>
                          {diff > 0 ? '+' : ''}
                          {diff}
                        </em>
                      )}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        )}
        <div className="sql-output">
          {view === 'Plan' ? (
            <pre className="overflow-auto p-4">{plan}</pre>
          ) : table.columns.length ? (
            <>
              <ResultsTable key={view + index} table={table} />
              <div className="sql-count">
                {view === 'Schema'
                  ? 'Public schema after execution'
                  : (frame.count! > 100 ? 'Showing 100 of ' : '') +
                    frame.count +
                    ' rows · ' +
                    table.columns.length +
                    ' columns'}
              </div>
            </>
          ) : (
            <p className="p-5">{frame.count} rows affected. Use RETURNING * to inspect changed rows.</p>
          )}
        </div>
      </div>
      <div className="sql-shortcuts">
        ← → &nbsp; Navigate phases &nbsp; · &nbsp; Space &nbsp; Play or pause &nbsp; · &nbsp; Ctrl +
        Enter &nbsp; Run query
      </div>
    </section>
  )
}

export default function SqlWorkspace(props: Props) {
  const { job, result, choose, update, index, onRun, busy } = props
  const { frames, schema } = result
  const [dialog, setDialog] = useState(
    new URLSearchParams(location.search).get('tab') === 'guide' ? 'guide' : '',
  )
  const [arena, setArena] = useState(false)
  const [copied, setCopied] = useState(false)
  const [setup, setSetup] = useState(job.input)
  const dataset = datasets.find((d) => d.input === job.input)
  const pack = dataset ?? datasets[0]
  const challenge = pack.challenge
  const final = frames.at(-1)?.table
  const correct =
    final?.columns.length === 1 &&
    final.rows.length === challenge.answer.length &&
    final.rows.every((row, i) => String(row[final.columns[0]]) === challenge.answer[i])
  const [lastSchema, setLastSchema] = useState<{ input: string; rows: Result['schema'] }>()
  useEffect(() => {
    if (schema) setLastSchema({ input: job.input, rows: schema })
  }, [schema, job.input])
  const columns = schema ?? (lastSchema?.input === job.input ? lastSchema.rows : []) ?? []
  const tables = Array.from(new Set(columns.map((c) => c.table_name)))
  return (
    <main className="sql-studio">
      <div className="sql-title">
        <div className="flex items-center gap-3">
          <Database />
          <div>
            <h1>SQL Visualizer</h1>
            <p>Follow your query through each phase</p>
          </div>
        </div>
        <div className="sql-switch">
          {datasets.map((d, i) => {
            const Icon = [Buildings, ShoppingCart, GraduationCap][i]
            return (
              <button
                key={d.name}
                aria-pressed={dataset === d}
                onClick={() =>
                  choose(arena ? d.starter : d === datasets[0] ? d.examples[1] : d.examples[0])
                }
              >
                <Icon />
                {d.name}
              </button>
            )
          })}
        </div>
      </div>
      <div className="sql-layout">
        <aside className="sql-sidebar">
          <div className="sql-switch">
            <button aria-pressed={!arena} onClick={() => setArena(false)}>
              <Database />
              Explorer
            </button>
            <button aria-pressed={arena} onClick={() => setArena(true)}>
              <Target />
              Challenge Arena
            </button>
          </div>
          {arena ? (
            <div className="sql-challenge">
              <small>{pack.name} challenge</small>
              <p>{challenge.task}</p>
              <details>
                <summary>Hint</summary>
                {challenge.hint}
              </details>
              <button className="text-link" onClick={() => choose(pack.starter)}>
                Load starter
              </button>
              {dataset && final && (
                <p role="status">
                  {correct ? 'Correct! All rows match.' : 'Check your selected columns and row order.'}
                </p>
              )}
            </div>
          ) : (
            <details className="sql-examples" open>
              <summary>{dataset ? 'Example queries' : 'Custom setup · Company HR examples'}</summary>
              <div>
                {pack.examples.map((e) => (
                  <button
                    key={e.name}
                    aria-pressed={job.code === e.code && job.input === e.input}
                    onClick={() => choose(e)}
                  >
                    {e.name}
                  </button>
                ))}
              </div>
            </details>
          )}
          <div className="sql-file">
            <Code />
            query.sql<span className="ml-auto">Ctrl + Enter</span>
            <button
              aria-label="Copy query"
              title="Copy query"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(job.code)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1500)
                } catch {
                  window.prompt('Copy query', job.code)
                }
              }}
            >
              {copied ? <CheckCircle /> : <Copy />}
            </button>
          </div>
          <Editor
            job={job}
            line={frames[index]?.phase === 'Result' ? 0 : (frames[index]?.line ?? 0)}
            onEdit={(code) => update({ ...job, code })}
          />
          <div className="sql-run">
            <button className="primary" onClick={onRun}>
              {busy ? <Square weight="fill" /> : <Play weight="fill" />}
              {busy ? 'Stop' : 'Run query'}
            </button>
            <span>
              {busy
                ? 'Running…'
                : frames.length
                  ? frames[index].phase + ' · ' + frames.length + ' phases'
                  : 'PostgreSQL'}
            </span>
          </div>
          <div className="sql-schema">
            <div className="flex items-center justify-between gap-2">
              <small>Schema</small>
              <button
                className="ml-auto"
                onClick={() => {
                  setSetup(job.input)
                  setDialog('setup')
                }}
              >
                Database setup
              </button>
              <button onClick={() => setDialog('guide')}>
                <BookOpen />
                Guide
              </button>
            </div>
            {tables.map((name) => (
              <details key={name}>
                <summary>{name}</summary>
                {columns
                  .filter((c) => c.table_name === name)
                  .map((c) => (
                    <div className="flex justify-between" key={c.column_name}>
                      {c.column_name}
                      <span>{c.data_type}</span>
                    </div>
                  ))}
              </details>
            ))}
            {!tables.length && (
              <p>{schema ? 'No public columns.' : 'Run your query to inspect the schema.'}</p>
            )}
          </div>
        </aside>
        <Execution {...props} />
      </div>
      {dialog === 'guide' && (
        <Modal title="SQL execution guide" close={() => setDialog('')}>
          <p>
            Each run starts with a fresh PostgreSQL database on your device. Use Database setup for table
            definitions and sample rows. Run one statement in query.sql.
          </p>
          {Object.entries(stages)
            .slice(0, 8)
            .map(([name, [, , text]]) => (
              <p className="mt-3" key={name}>
                <b className="saved">{name}</b> {text}
              </p>
            ))}
          <p className="mt-4">
            Playback shows logical stages for supported queries. More complex statements may show only
            the final result. Open Plan to see PostgreSQL’s execution plan when available.
          </p>
        </Modal>
      )}
      {dialog === 'setup' && (
        <Modal title="Database setup" close={() => setDialog('')}>
          <p>These statements run before every query in a fresh database.</p>
          <textarea
            aria-label="Database setup"
            spellCheck={false}
            value={setup}
            onChange={(e) => setSetup(e.target.value)}
          />
          <button
            className="primary"
            onClick={() => {
              if (setup !== job.input) update({ ...job, input: setup })
              setDialog('')
            }}
          >
            Save setup
          </button>
        </Modal>
      )}
    </main>
  )
}
