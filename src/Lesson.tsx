import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  Shuffle,
  Lightning,
  ChartBar,
  SquaresFour,
} from '@phosphor-icons/react'
import { isSequence, recordGraph, lessonUrl, lessons, topics, record, sampleFor } from './catalog'
import type { Lesson, Sample, Graph } from './catalog'
import { implementation } from './implementations'
import { Save } from './learning'
import { Diagram } from './Diagram'
import { GraphCanvas, GraphEditor } from './GraphEditor'
import Player from './Player'

export default function LessonPage({ lesson: item }: { lesson: Lesson }) {
  const [sample, setSample] = useState(() => sampleFor(item))
  const [recording, setRecording] = useState(() => record(item, sample))
  const [error, setError] = useState('')
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [cells, setCells] = useState(false)
  const [python, setPython] = useState(false)
  const [tab, setTab] = useState('Learn')
  const { steps } = recording
  const step = steps[index]
  const last = steps.length - 1
  const graph = recording.graph
  const search = item.category === 'searching'
  const array = search || item.category === 'sorting'
  const sequence = isSequence(item)
  const next = lessons[lessons.indexOf(item) + 1]
  const code = implementation(item, recording.argument, python)
  function seek(i: number) {
    setIndex(Math.min(last, Math.max(i, 0)))
    setPlaying(false)
  }
  function play() {
    if (index === last) setIndex(0)
    setPlaying(!playing)
  }
  function apply(next: Sample | Graph, autoplay = false) {
    setPlaying(false)
    try {
      const data = 'positions' in next ? recordGraph(item, next) : record(item, next)
      if ('input' in next) setSample(next)
      setRecording(data)
      setError('')
      setIndex(0)
      setPlaying(autoplay && data.steps.length > 1)
    } catch (e) {
      setError((e as Error).message)
    }
  }
  useEffect(() => {
    if (!playing) return
    if (index === last) {
      setPlaying(false)
      return
    }
    const id = setTimeout(() => setIndex(index + 1), 650 / speed)
    return () => clearTimeout(id)
  }, [index, last, playing, speed])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      const target = e.target as HTMLElement
      if (document.querySelector('dialog[open]') || target.closest('input,select,textarea')) return
      if (e.key === ' ' && !target.closest('button,a')) play()
      else if (e.key === 'ArrowLeft') seek(index - 1)
      else if (e.key === 'ArrowRight') seek(index + 1)
      else if (e.key.toLowerCase() === 'r') seek(0)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const label = sequence
    ? 'Operations · number to add, - to remove'
    : item.run === 'queens'
      ? 'Board size (1–8)'
      : item.run === 'fibonacci'
        ? 'Term n (0–10)'
        : 'Values · comma separated'
  return (
    <main className="page lesson">
      <a className="text-link" href={'/algorithms?category=' + item.category}>
        <ArrowLeft />
        {topics[item.category]}
      </a>
      <div className="section-heading">
        <h1>{item.title}</h1>
        <div className="flex items-center gap-2">
          <Save lesson={item} />
          <Save lesson={item} complete />
        </div>
      </div>
      <p>{item.summary}</p>
      <div className="lesson-grid">
        <div className="lesson-left">
          <section className="surface stage">
            {graph ? (
              <GraphCanvas {...{ graph, item, step, apply }} />
            ) : (
              <>
                <div className="panel-head">
                  <h2>
                    <ChartBar size={20} />
                    Visualization
                  </h2>
                  {array && (
                    <button className="button" onClick={() => setCells(!cells)}>
                      {cells ? <ChartBar /> : <SquaresFour />}
                      {cells ? 'Bar chart' : 'Array cells'}
                    </button>
                  )}
                  {!array && <span className="subtle">{item.difficulty}</span>}
                </div>
                <div className="canvas">
                  <Diagram item={item} step={step} recording={recording} cells={cells} />
                </div>
              </>
            )}
            <div className="explanation" aria-live="polite">
              <Lightning weight="fill" />
              {step.note}
            </div>
          </section>
          <Player count={steps.length} {...{ index, playing, seek, play, speed, setSpeed }} />
        </div>
        <aside className="surface lesson-aside">
          {graph ? (
            <GraphEditor {...{ graph, item, apply, error }} />
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                apply(sample, true)
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2>Custom input</h2>
                {(array || item.run === 'redBlackTree' || item.run === 'hashMap') && (
                  <button type="button" className="button" onClick={() => apply(sampleFor(item, true))}>
                    <Shuffle />
                    Randomize
                  </button>
                )}
              </div>
              <label>
                {label}
                <input
                  value={sample.input}
                  aria-label="Custom input"
                  onChange={(e) => {
                    setPlaying(false)
                    setSample({ ...sample, input: e.target.value })
                  }}
                />
              </label>
              {search && (
                <label>
                  Target
                  <input
                    type="number"
                    value={sample.target}
                    onChange={(e) => setSample({ ...sample, target: e.target.value })}
                  />
                </label>
              )}
              {error && (
                <p className="error mt-2" role="alert">
                  {error}
                </p>
              )}
              <button className="primary mt-4 w-full">
                Visualize <ArrowRight />
              </button>
            </form>
          )}
          <div className="tab-bar">
            {['Learn', 'Code'].map((title) => (
              <button
                key={title}
                className={tab === title ? 'picked' : ''}
                onClick={() => setTab(title)}
              >
                {title}
              </button>
            ))}
          </div>
          {tab === 'Learn' ? (
            <div className="notes">
              <div className="complexity">
                <div>
                  Time <code>{item.time}</code>
                </div>
                <div>
                  Space <code>{item.space}</code>
                </div>
              </div>
              <p>{item.tip}</p>
              {graph && (
                <p>
                  V counts vertices and E counts edges. Space here excludes the graph. The algorithm
                  reads edges in the order shown. In undirected mode, each edge works both ways.
                </p>
              )}
              {item.category === 'data-structure' && (
                <p>Time is per operation. Space counts the stored structure.</p>
              )}
              {sequence && (
                <p>
                  A dash removes the {item.run === 'stack' ? 'top item' : 'first item'}. Try adding
                  another operation at the end.
                </p>
              )}
            </div>
          ) : (
            <div className="notes">
              <div className="flex gap-2 mb-3">
                <button
                  className={'button ' + (!python ? 'saved' : '')}
                  onClick={() => setPython(false)}
                >
                  JavaScript
                </button>
                <button className={'button ' + (python ? 'saved' : '')} onClick={() => setPython(true)}>
                  Python
                </button>
              </div>
              <pre>{code}</pre>
              <a
                className="text-link mt-4"
                href={'/playground?lesson=' + item.id + '&lang=' + (python ? 'py' : 'js')}
                onClick={() => {
                  try {
                    sessionStorage.setItem('srs:lesson:' + item.id, JSON.stringify(recording.argument))
                  } catch {}
                }}
              >
                Open in playground <ArrowSquareOut />
              </a>
            </div>
          )}
        </aside>
      </div>
      {next && (
        <a href={lessonUrl(next)} className="text-link ml-auto mt-7">
          Next · {next.title}
          <ArrowRight />
        </a>
      )}
    </main>
  )
}
