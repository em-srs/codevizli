import { useState, useEffect, useRef } from 'react'
import {
  ArrowCounterClockwise,
  BookOpen,
  CaretDown,
  CaretUp,
  Check,
  Code,
  Copy,
  Database,
  Keyboard,
  ListBullets,
  Play,
  Square,
  Stack,
  Terminal,
  TerminalWindow,
  X,
  FileCode,
  BracketsCurly,
} from '@phosphor-icons/react'
import { examples, languages } from './model'
import type { Job, Language, Message, Result } from './model'
import Editor from './Editor'
import Player from './Player'
import SqlWorkspace from './SqlTools'
import { initialQuery, sqlExamples } from './datasets'
import { findLesson, record, sampleFor } from './catalog'
import { implementation } from './implementations'
import Display, { Variables } from './Display'

const defaultExample = (language: Language) => examples.find((item) => item.language === language)!
const isSQL = (job: Job) => job.language === languages[2]
const params = new URLSearchParams(location.search)
const lesson = location.pathname === '/playground' && findLesson(params.get('lesson') || '')
const initialLanguage = lesson && params.get('lang') === 'py' ? languages[1] : languages[0]
const draftKey = (language: Language) =>
  lesson ? 'srs:exercise:' + lesson.id + ':' + language : 'srs:' + language
const matchingExample = (job: Job) =>
  [...examples, ...sqlExamples].find(
    (e) => e.language === job.language && e.code === job.code && e.input === job.input,
  )
const getDraft = (language: Language): Job => {
  try {
    const saved = JSON.parse(localStorage.getItem(draftKey(language)) || 'null')
    if (saved && typeof saved.code === 'string' && typeof saved.input === 'string')
      return { ...saved, language }
  } catch {
    /* Private browsing can disable storage. */
  }
  return defaultExample(language)
}
function initialJob(sqlOnly: boolean): Job {
  if (sqlOnly) {
    const saved = getDraft(languages[2])
    return matchingExample(saved) === defaultExample(languages[2]) ? initialQuery : saved
  }
  if (!lesson) return getDraft(languages[0])
  let argument = record(lesson, sampleFor(lesson)).argument
  try {
    const saved = sessionStorage.getItem('srs:lesson:' + lesson.id)
    if (saved) argument = JSON.parse(saved)
  } catch {}
  return {
    language: initialLanguage,
    code: implementation(lesson, argument, initialLanguage === 'Python'),
    input: '',
  }
}
const keys = [
  ['Ctrl + Enter', 'Visualize code'],
  ['Space', 'Play or pause'],
  ['← / →', 'Previous or next step'],
  ['Home / End', 'First or last step'],
  ['Esc', 'Close or collapse'],
]

export default function Playground({ sqlOnly = false }) {
  const [job, setJob] = useState(() => initialJob(sqlOnly))
  const [result, setResult] = useState<Result>({ frames: [] })
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [loading, setLoading] = useState('')
  const [tab, setTab] = useState(sqlOnly ? 'Output' : 'Variables')
  const [expanded, setExpanded] = useState(false)
  const [inputOpen, setInputOpen] = useState(sqlOnly || Boolean(job.input))
  const [copied, setCopied] = useState(false)
  const [menu, setMenu] = useState(false)
  const [dialog, setDialog] = useState<'help' | 'reset' | Job>()
  const modal = useRef<HTMLDialogElement>(null)
  const worker = useRef<Worker | null>(null)
  const timer = useRef<number>(0)
  const { frames, error } = result
  const frame = frames[index]
  const previous = frames[index - 1]
  const last = frames.length - 1
  const busy = Boolean(loading)
  const preset = matchingExample(job)

  function stop() {
    window.clearTimeout(timer.current)
    worker.current?.terminate()
    worker.current = null
    setLoading('')
    setPlaying(false)
  }

  function update(next: Job, save = true) {
    stop()
    setJob(next)
    setIndex(0)
    setResult({ frames: [] })
    if (save) {
      try {
        localStorage.setItem(draftKey(next.language), JSON.stringify(next))
      } catch {
        /* Run in memory. */
      }
    }
  }

  function run(next: Job, preview = false) {
    stop()
    setResult({ frames: [] })
    setIndex(0)
    if (!next.code.trim()) {
      setResult({ frames: [], error: 'Enter some code before running.' })
      return
    }
    setLoading('Loading ' + next.language + '…')
    const instance = new Worker(new URL('./runner.worker.ts', import.meta.url), { type: 'module' })
    worker.current = instance
    function fail(message: string) {
      if (instance !== worker.current) return
      stop()
      setResult({ frames: [], error: message })
    }
    timer.current = window.setTimeout(() => fail('Runtime loading timed out. Try again.'), 45000)
    instance.onerror = (e) => fail(e.message || 'Could not load the runtime.')
    instance.onmessage = ({ data }: MessageEvent<Message>) => {
      if (instance !== worker.current) return
      window.clearTimeout(timer.current)
      if ('ready' in data) {
        setLoading('Running…')
        timer.current = window.setTimeout(
          () => fail('Stopped after 5 seconds. Check for a long loop or query.'),
          5000,
        )
        return
      }
      stop()
      if (!data.frames?.length && !data.error) data.error = 'No executable steps found.'
      setResult(data)
      if (data.error) {
        setTab('Output')
      } else if (preview) {
        const lines = next.code.split('\n')
        const comparison = data.frames.findIndex((step) => {
          const source = lines[step.line - 1]
          return /\b(if|while)\b/.test(source) && Object.values(step.variables).some(Array.isArray)
        })
        const firstArray = data.frames.findIndex((step) =>
          Object.values(step.variables).some(Array.isArray),
        )
        setIndex(comparison >= 0 ? comparison : Math.max(firstArray, 0))
      } else {
        setPlaying(data.frames.length > 1)
      }
    }
    instance.postMessage(next)
  }

  function changeLanguage(language: Language) {
    const next = getDraft(language)
    update(next, false)
    setInputOpen(isSQL(next) || Boolean(next.input))
    setTab(isSQL(next) ? 'Output' : 'Variables')
    if (matchingExample(next)) run(next, true)
  }
  function loadExample(next: Job) {
    setMenu(false)
    setDialog(undefined)
    update(next)
    setInputOpen(isSQL(next) || Boolean(next.input))
    setTab(isSQL(next) ? 'Output' : 'Variables')
    run(next, true)
  }
  function choose(next: Job) {
    setMenu(false)
    const current = next.language === job.language ? job : getDraft(next.language)
    if (matchingExample(current)) loadExample(next)
    else setDialog(next)
  }
  function seek(value: number) {
    setPlaying(false)
    setIndex(Math.max(0, Math.min(value, last)))
  }
  function play() {
    if (last < 1) return
    if (index === last) setIndex(0)
    setPlaying(!playing)
  }

  useEffect(() => {
    if (preset) run(job, true)
    return stop
  }, [])
  useEffect(() => {
    if (!playing) return
    if (index >= last) {
      setPlaying(false)
      return
    }
    const tick = setTimeout(() => setIndex(index + 1), (sqlOnly ? 1600 : 700) / speed)
    return () => clearTimeout(tick)
  }, [playing, index, last, speed, sqlOnly])
  useEffect(() => {
    if (dialog) modal.current?.showModal()
    else modal.current?.close()
  }, [dialog])
  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      if (dialog || document.querySelector('dialog[open]')) return
      if (e.key === 'Escape') {
        setMenu(false)
        setExpanded(false)
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault()
        if (!busy) run(job)
        return
      }
      if ((e.target as HTMLElement).closest('input,textarea,select,[contenteditable=true]')) return
      if (e.key === ' ' && !(e.target as HTMLElement).closest('button')) play()
      else if (e.key === 'ArrowRight') seek(index + 1)
      else if (e.key === 'ArrowLeft') seek(index - 1)
      else if (e.key === 'Home') seek(0)
      else if (e.key === 'End') seek(last)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  })

  const inputTitle = isSQL(job) ? 'Database setup' : 'Input'
  const codeLine = job.code.split('\n')[(frame?.line ?? 0) - 1] ?? ''
  const message =
    loading ||
    error ||
    (sqlOnly ? 'Run your query to inspect the results.' : 'Click Visualize to trace your code.')
  const tabs = isSQL(job) ? ['Output', 'Schema'] : ['Variables', 'Call stack', 'Output']
  const output =
    error ||
    frame?.output ||
    (frames.at(-1)?.output ? 'Output appears as you step through the code.' : 'No output at this step.')

  return (
    <div className={'playground ' + (expanded ? 'expanded' : '')} onClick={() => setMenu(false)}>
      {sqlOnly ? (
        <SqlWorkspace
          {...{
            job,
            result,
            choose,
            update,
            index,
            playing,
            speed,
            setSpeed,
            play,
            seek,
            busy,
            message,
          }}
          onRun={() => (busy ? stop() : run(job))}
        />
      ) : (
        <>
          <div className="shell play-tools flex items-center gap-4">
            <h1>Playground</h1>
            {lesson && (
              <a className="text-link" href={'/visualizer/' + lesson.id}>
                {lesson.title}
              </a>
            )}
            <div className="relative">
              <button
                className="button examples"
                aria-label="Examples"
                aria-expanded={menu}
                onClick={(e) => {
                  e.stopPropagation()
                  setMenu(!menu)
                }}
              >
                <BookOpen size={19} />
                <span>Examples</span>
                <CaretDown size={13} />
              </button>
              {menu && (
                <div className="dropdown">
                  {languages.map((language) => (
                    <div key={language}>
                      <strong>{language}</strong>
                      {examples
                        .filter((e) => e.language === language)
                        .map((e) => (
                          <button key={e.name} onClick={() => choose(e)}>
                            {e.name}
                            {preset === e && <Check />}
                          </button>
                        ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button
                className="icon shortcuts"
                title="Keyboard shortcuts"
                aria-label="Keyboard shortcuts"
                onClick={() => setDialog('help')}
              >
                <Keyboard />
              </button>
              <button className="primary ml-2" onClick={() => (busy ? stop() : run(job))}>
                {busy ? <Square weight="fill" /> : <Play weight="fill" />}
                {busy ? 'Stop' : 'Visualize'}
              </button>
            </div>
          </div>
          <main className="shell">
            <div className="workspace">
              <section className="surface code-pane">
                <div className="panel-head">
                  <h2>
                    <Code size={21} />
                    Code editor
                  </h2>
                  <label className="language">
                    {isSQL(job) ? <Database /> : job.language === 'Python' ? <FileCode /> : <b>JS</b>}
                    {job.language}
                    <CaretDown size={13} />
                    <select
                      aria-label="Language"
                      value={job.language}
                      onChange={(e) => changeLanguage(e.target.value as Language)}
                    >
                      {languages.map((lang) => (
                        <option key={lang}>{lang}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <Editor job={job} line={frame?.line ?? 0} onEdit={(code) => update({ ...job, code })} />
                <div className="edit-tools">
                  <button
                    className="button"
                    onClick={() => setInputOpen(!inputOpen)}
                    aria-expanded={inputOpen}
                  >
                    <TerminalWindow size={17} />
                    {inputTitle}
                    {inputOpen ? <CaretDown size={12} /> : <CaretUp size={12} />}
                  </button>
                  <button
                    className="icon ml-auto"
                    title="Restore example"
                    aria-label="Restore example"
                    onClick={() => setDialog('reset')}
                  >
                    <ArrowCounterClockwise />
                  </button>
                  <button
                    className="icon"
                    title="Copy code"
                    aria-label="Copy code"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(job.code)
                        setCopied(true)
                        setTimeout(() => setCopied(false), 1500)
                      } catch {
                        window.prompt('Copy your code', job.code)
                      }
                    }}
                  >
                    {copied ? <Check /> : <Copy />}
                  </button>
                </div>
                {inputOpen && (
                  <textarea
                    aria-label={inputTitle}
                    value={job.input}
                    spellCheck={false}
                    placeholder={
                      isSQL(job) ? 'CREATE TABLE …' : 'One value per line for input() or prompt()'
                    }
                    onChange={(e) => update({ ...job, input: e.target.value })}
                  />
                )}
              </section>
              <Display
                frame={frame}
                phases={isSQL(job) ? frames : undefined}
                seek={seek}
                previous={previous}
                source={codeLine}
                expanded={expanded}
                expand={() => setExpanded(!expanded)}
                busy={busy}
                message={message}
              />
              <section className="surface inspector">
                <div className="tab-bar">
                  {tabs.map((name) => (
                    <button
                      key={name}
                      className={tab === name ? 'picked' : ''}
                      onClick={() => setTab(name)}
                    >
                      {name === 'Schema' ? (
                        <Database />
                      ) : name === 'Variables' ? (
                        <BracketsCurly />
                      ) : name === 'Call stack' ? (
                        <Stack />
                      ) : (
                        <Terminal />
                      )}
                      {name}
                      {name === 'Output' && (error || frames.at(-1)?.output) && (
                        <i className={error ? 'error' : ''} />
                      )}
                    </button>
                  ))}
                </div>
                <div className="inspected">
                  {tab === 'Schema' ? (
                    result.schema?.length ? (
                      <table>
                        <thead>
                          <tr>
                            <th>Table</th>
                            <th>Column</th>
                            <th>Type</th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.schema.map((column) => (
                            <tr key={column.table_name + '.' + column.column_name}>
                              <td>{column.table_name}</td>
                              <td>{column.column_name}</td>
                              <td>{column.data_type}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p className="subtle">Run a query to see the tables in the public schema.</p>
                    )
                  ) : tab === 'Output' ? (
                    <pre className={error ? 'error' : ''}>{output}</pre>
                  ) : !frame ? (
                    <p className="subtle">
                      {busy ? 'Preparing trace…' : 'Run your code to inspect this step.'}
                    </p>
                  ) : tab === 'Variables' ? (
                    <Variables frame={frame} previous={previous} />
                  ) : (
                    <ol>
                      {frame.stack
                        .map((fn, i) => (
                          <li key={i}>
                            <ListBullets />
                            {fn}
                          </li>
                        ))
                        .reverse()}
                    </ol>
                  )}
                </div>
              </section>
            </div>
            <Player count={frames.length} {...{ index, playing, speed, setSpeed, seek, play }} />
          </main>
        </>
      )}
      <dialog ref={modal} onCancel={() => setDialog(undefined)}>
        <div className="flex items-center justify-between gap-5 mb-4">
          <h2>{dialog === 'help' ? 'Keyboard shortcuts' : 'Replace current code?'}</h2>
          <button aria-label="Close" className="icon" onClick={() => setDialog(undefined)}>
            <X />
          </button>
        </div>
        {dialog === 'help' ? (
          keys.map(([key, label]) => (
            <p className="flex justify-between gap-8 py-2" key={key}>
              {label}
              <kbd>{key}</kbd>
            </p>
          ))
        ) : (
          <>
            <p>
              This replaces the saved code and input for{' '}
              {typeof dialog === 'object' ? dialog.language : job.language}.
            </p>
            <div className="flex gap-3 justify-end mt-6">
              <button className="button" onClick={() => setDialog(undefined)}>
                Cancel
              </button>
              <button
                className="primary"
                onClick={() =>
                  loadExample(typeof dialog === 'object' ? dialog : defaultExample(job.language))
                }
              >
                Replace
              </button>
            </div>
          </>
        )}
      </dialog>
    </div>
  )
}
