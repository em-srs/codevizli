import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Cube, Code, Terminal, Stack, CheckCircle } from '@phosphor-icons/react'
import Player from '../Player'
import { lessons } from './catalog.ts'
import LessonBrowser from './LessonBrowser'
import Relations from './Relations'
import './oop.css'

export default function Oop() {
  const initial = new URLSearchParams(location.search).get('lesson')
  const [answer,setAnswer] = useState<number | null>(null)
  const [selected, setSelected] = useState(lessons.find(l => l.id === initial) ?? lessons[0])
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [inspect, setInspect] = useState('')
  const current = useRef<HTMLDivElement>(null)
  const source = useRef<HTMLDivElement>(null)
  const frame = selected.frames[index]
  const object = frame.objects.find(o => o.id === inspect) ?? frame.objects.at(-1)
  function seek(i: number) { setPlaying(false); setIndex(i) }
  useEffect(() => {
    const box = source.current
    const line = box?.querySelector<HTMLElement>('.executing')
    if (!box || !line) return
    const centerLine = () => {
      box.scrollTop = line.offsetTop - (box.clientHeight - line.offsetHeight) / 2
    }
    centerLine()
    const observer = new ResizeObserver(centerLine)
    observer.observe(box)
    return () => observer.disconnect()
  }, [index, selected])
  useEffect(() => {
    document.title = selected.title + ' · OOP Visualizer · codevizli'
  }, [selected])
  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (index >= selected.frames.length - 1) setPlaying(false)
      else setIndex(index + 1)
    }, 1800 / speed)
    return () => clearTimeout(timer)
  }, [playing, index, speed, selected])
  useEffect(() => {
    const keyboard = (e: KeyboardEvent) => {
      if (document.querySelector('dialog[open]') || (e.target as HTMLElement).closest('button,input,select,textarea,a')) return
      if (e.key === 'ArrowRight') { e.preventDefault(); seek(Math.min(index + 1, selected.frames.length - 1)) }
      if (e.key === 'ArrowLeft') { e.preventDefault(); seek(Math.max(index - 1, 0)) }
    }
    window.addEventListener('keydown', keyboard)
    return () => window.removeEventListener('keydown', keyboard)
  }, [index, selected])
  return (
    <main className="page oop">
      <header className="oop-heading">
        <div><h1>OOP Visualizer</h1></div>
        <div ref={current} className="oop-current">
          <h2>{selected.title}</h2>
          <p>{selected.summary}</p>
        </div>
        <span className="oop-mode"><Code /> Guided {selected.language} simulation</span>
      </header>
      <div className="oop-layout">
        <LessonBrowser selected={selected} onSelect={lesson => {
          if (current.current && current.current.getBoundingClientRect().top < 0) {
            current.current.scrollIntoView({ block: 'start' })
          }
          setSelected(lesson)
          seek(0)
          setInspect('')
          setAnswer(null)
          history.replaceState(null, '', '/oop?lesson=' + lesson.id)
        }} />
        <section className="surface oop-stage">
          <div className="oop-panel-title"><Cube /><h2>Objects & references</h2><span>Conceptual view</span></div>
          <section className="oop-explanation" aria-live="polite">
            <span className="oop-step">{index === selected.frames.length-1 ? <CheckCircle /> : String(index+1).padStart(2,'0')}</span>
            <div><h2>{frame.title}</h2><p>{frame.note}</p></div>
          </section>
          <div className="oop-canvas">
            <Relations key={selected.id} lesson={selected} frame={frame} />
            {selected.relation !== selected.summary && <p className="oop-relation">{selected.relation}</p>}
            <div className="oop-object-list">
              {!frame.objects.length && <div className="oop-empty"><h3>A class is a blueprint.</h3><p>Step forward to create the first object.</p></div>}
              {frame.objects.map(o => {
                const refs = Object.entries(frame.refs).filter(([,id]) => id === o.id)
                return <div key={o.id} className="oop-object-row">
                  <div className="oop-refs">{refs.length ? refs.map(([name]) => <span key={name}>{name}<ArrowRight /></span>) : <small>{!Object.keys(frame.refs).length && frame.stack.length > 1 ? 'Initializing' : 'Unreferenced'}</small>}</div>
                  <button className={'oop-object ' + (object?.id === o.id ? 'selected' : '')} aria-pressed={object?.id === o.id} onClick={() => setInspect(o.id)}>
                    <div><Cube /><b>{o.type}</b><small>#{o.id}</small></div>
                    {Object.entries(o.fields).map(([key,value]) => <span key={key}><code>{key}</code><strong>{String(value)}</strong></span>)}
                  </button>
                </div>
              })}
            </div>
          </div>
          <Player count={selected.frames.length} {...{index,playing,speed,setSpeed,seek}} play={() => { if(index === selected.frames.length-1) setIndex(0); setPlaying(!playing) }} />
        </section>
        <section className="surface oop-code">
          <div className="oop-panel-title"><Code /><h2>{selected.language === 'C++' ? 'Example.cpp' : 'Example.java'}</h2><span>Read only</span></div>
          <div ref={source} className="oop-source" aria-label={selected.language+' example'}>
            {selected.code.split('\n').map((line,i) => <div key={i} className={frame.line === i+1 ? 'executing' : ''} aria-current={frame.line === i+1 ? 'step' : undefined}>
              <span>{i+1}</span><code>{line}</code>
            </div>)}
          </div>
          <p className="oop-disclosure">Guided example · Code is shown without execution.</p>
        </section>
        <aside className="surface oop-inspector">
          <div className="oop-panel-title"><Stack /><h2>Inspector</h2></div>
          <section className="oop-binding"><small>{frame.phase ?? 'Runtime'}</small><h3>{frame.focus ?? selected.title}</h3><p>{frame.phase === 'Compile time' ? 'Type checking and method selection. No runtime call stack is active at this step.' : 'Watch references, fields and method calls as the example progresses.'}</p></section>
          <section><small>Selected object</small><h3>{object ? object.type + ' #' + object.id : 'No instance yet'}</h3>
            <p>{object ? 'Select an object in the diagram to inspect its state.' : 'The first allocation will appear here.'}</p>
            {object && Object.entries(object.fields).map(([k,v]) => <div className="oop-field" key={k}><code>{k}</code><b>{v}</b></div>)}
          </section>
          <section><small>Call stack · top first</small><ol className="oop-stack">{!frame.stack.length && <li>No runtime calls</li>}{[...frame.stack].reverse().map((s,i) => <li key={i}>{s}</li>)}</ol></section>
          <section><small><Terminal /> Console output</small><pre>{frame.output.length ? frame.output.join('\n') : 'No output yet.'}</pre></section>
        </aside>
      </div>
      <section className="oop-step-list" aria-label="Jump to a teaching step">{selected.frames.map((f,i)=><button key={i} aria-pressed={i===index} onClick={()=>seek(i)}><span>{i+1}</span>{f.title}</button>)}</section>
      {selected.question && <section className="surface oop-quiz"><h2>Check your understanding</h2><p>{selected.question.prompt}</p><div>{selected.question.choices.map((choice,i)=><button className="outline-action" key={choice} aria-pressed={answer===i} onClick={()=>setAnswer(i)}>{choice}</button>)}</div>{answer!==null && <p role="status"><b>{answer===selected.question.answer?'Correct. ':'Try again. '}</b>{selected.question.explanation}</p>}</section>}
      <p className="oop-disclosure">Object positions are illustrative and do not represent memory addresses. Reference reading · <a href="https://docs.oracle.com/javase/tutorial/java/IandI/override.html" target="_blank" rel="noreferrer">Java method dispatch</a> · <a href="https://en.cppreference.com/w/cpp/language/derived_class.html" target="_blank" rel="noreferrer">C++ inheritance</a> · <a href="https://en.cppreference.com/w/cpp/language/friend.html" target="_blank" rel="noreferrer">Friend declarations</a></p>
    </main>
  )
}
