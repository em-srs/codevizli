import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowsIn, ArrowsOut, CaretLeft, Keyboard, List, MagnifyingGlass,
  Rows, SidebarSimple, Stack, TreeStructure,
} from '@phosphor-icons/react'
import { Modal, Save } from '../learning'
import { protocolUrl, protocols, progressItem, layers } from './catalog'
import type { Category, Protocol } from './catalog'
import { actors, addressFor, timeline, visiblePackets } from './lessons'
import { Network, Sequence, tone } from './Network'
import { Inspector, PacketLog } from './Packets'
import { Library, Search } from './Library'
import Player from '../Player'
import './protocols.css'

function usePlayback(last: number) {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const clock = useRef<{ fraction: number; draw?: (fraction: number) => void }>({ fraction: 0 })
  function position(index: number, fraction: number) {
    clock.current.fraction = fraction
    clock.current.draw?.(fraction)
    setStep(index)
  }
  function seek(index: number) {
    setPlaying(false)
    position(Math.max(0, Math.min(last, index)), index >= last ? 1 : 0.56)
  }
  function jump(index: number) {
    position(index, 0)
    setPlaying(true)
  }
  function play() {
    if (!playing && (!step || (step === last && clock.current.fraction === 1))) position(1, 0)
    setPlaying(!playing)
  }
  useEffect(() => {
    if (!playing) return
    let frame: number
    let start = performance.now()
    function tick(now: number) {
      const timer = clock.current
      timer.fraction = Math.min(1, timer.fraction + Math.max(0, now - start) * speed / 3200)
      start = now
      timer.draw?.(timer.fraction)
      if (timer.fraction < 1) frame = requestAnimationFrame(tick)
      else if (step === last) setPlaying(false)
      else {
        timer.fraction = 0
        setStep(step + 1)
      }
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, speed, step, last])
  return { step, playing, setPlaying, speed, setSpeed, play, seek, jump, clock }
}

function selected() {
  const key = new URLSearchParams(location.search).get('lesson')
  return protocols.find(p => p.key === key) ?? protocols[0]
}

const shortcuts = [
  ['Space', 'Play or pause'], ['← / →', 'Previous or next event'], ['R', 'Reset to overview'],
  ['Ctrl K', 'Search protocols'], ['L', 'Toggle protocol list'], ['D', 'Diagram only'],
  ['F', 'Fullscreen'], ['?', 'Keyboard shortcuts'], ['Esc', 'Close panel or reset'],
]

export default function Protocols() {
  const [lesson, setLesson] = useState(selected)
  const [category, filter] = useState<Category>('All')
  const [sequence, setSequence] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [hideList, setHideList] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [focus, setFocus] = useState(false)
  const [full, setFull] = useState(false)
  const [popup, setPopup] = useState('')
  const [inspection, setInspection] = useState<number | null>(null)
  const trace = useMemo(() => timeline(lesson.key), [lesson])
  const { events, stages } = trace
  const { step, playing, setPlaying, speed, setSpeed, play, seek, jump, clock } = usePlayback(events.length)
  const packets = visiblePackets(trace, step)
  const active = packets.find(p => p.step === step)
  const current = events[step - 1]
  const details = useRef<HTMLElement>(null)
  const close = () => { setPopup(''); setInspection(null) }
  function open(panel: string) { setPlaying(false); setDrawer(false); setPopup(panel) }
  function inspect(index: number) { setPlaying(false); setInspection(index) }
  function choose(item: Protocol, back = false) {
    if (!back && lesson !== item) history.pushState(null, '', protocolUrl(item))
    close()
    setDrawer(false)
    setCollapsed(false)
    if (category !== item.category && category !== 'All') filter('All')
    seek(0)
    setLesson(item)
  }
  function toggleList() {
    setFocus(false)
    if (matchMedia('(max-width: 1050px)').matches) {
      setDrawer(!drawer)
      setPlaying(false)
    } else setHideList(!hideList)
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.querySelector<HTMLElement>('main.protocols')!.requestFullscreen()
    } catch { setFocus(true) }
  }
  useLayoutEffect(()=>{
    if (details.current) details.current.scrollTop = 0
  },[step,lesson])
  useEffect(() => {
    document.title = lesson.title + ' · Protocol Visualizer · codevizli'
  }, [lesson])
  useEffect(() => {
    const changed = () => setFull(!!document.fullscreenElement)
    const resize = () => { if (window.innerWidth>1050) setDrawer(false) }
    document.addEventListener('fullscreenchange',changed)
    window.addEventListener('resize',resize)
    return () => {
      document.removeEventListener('fullscreenchange',changed)
      window.removeEventListener('resize',resize)
    }
  }, [])
  useEffect(() => {
    const back = () => choose(selected(),true)
    function key(e: KeyboardEvent) {
      const target = e.target as HTMLElement
      if (popup || inspection !== null || document.querySelector('dialog[open]') || target.closest('input,select,textarea,dialog')) return
      const k = e.key.toLowerCase()
      if ((e.ctrlKey || e.metaKey) && k==='k') open('search')
      else if (e.ctrlKey || e.metaKey || e.altKey) return
      else if (k===' ' && !target.closest('button,a')) play()
      else if (k==='arrowleft') seek(step-1)
      else if (k==='arrowright' || k==='s') seek(step+1)
      else if (k==='r') seek(0)
      else if (k==='l') toggleList()
      else if (k==='d') setFocus(!focus)
      else if (k==='f') void fullscreen()
      else if (k==='?') open('keys')
      else if (k==='escape') {
        if (drawer) setDrawer(false)
        else if (focus) setFocus(false)
        else seek(0)
      } else return
      e.preventDefault()
    }
    window.addEventListener('keydown', key)
    window.addEventListener('popstate',back)
    return () => {
      window.removeEventListener('keydown',key)
      window.removeEventListener('popstate',back)
    }
  })

  const info = current ? [
    ['Transport', lesson.transport],
    ...(active ? [['From', addressFor(active,active.from)], ['To', addressFor(active,active.to)],
      ...active.fields.slice(0,2).map(f=>[f.label,f.value])] : [['Activity','Local processing']]),
  ] : [
    ['Transport', lesson.transport],
    ['Stages', stages.length], ['Packets', trace.packets.length], ['Standard', lesson.reference],
  ]
  return (
    <main className={'page protocols'+(hideList?' no-list':'')+(focus?' focus-mode':'')+(drawer?' drawer-open':'')}>
      <div className="net-header">
        <h1>Protocol Visualizer</h1>
        <div className="net-actions">
          <button className="outline-action drawer-toggle" aria-label="Protocols" onClick={toggleList}><List />Library</button>
          <button className="net-find outline-action" aria-label="Search protocols" onClick={()=>open('search')}>
            <MagnifyingGlass /><span>Search protocols</span><kbd>Ctrl K</kbd>
          </button>
          <button title="Keyboard shortcuts (?)" aria-label="Keyboard shortcuts" className="icon keys-toggle" onClick={()=>open('keys')}><Keyboard /></button>
          <Save lesson={progressItem(lesson)} />
          <Save lesson={progressItem(lesson)} complete />
        </div>
      </div>
      {drawer && <button aria-label="Dismiss list" className="net-scrim" onClick={()=>setDrawer(false)} />}
      <Library {...{ lesson, trace, step, category, filter, choose, collapsed }} seek={jump}
        toggle={()=>setCollapsed(!collapsed)} close={()=>setDrawer(false)} />
      <section className="net-stage surface" aria-label="Simulation">
        <div className="net-tools">
          <button title="Protocol list (L)" aria-label="Protocol list" className="icon list-toggle" aria-pressed={!hideList && !focus} onClick={toggleList}><SidebarSimple /></button>
          <div role="group" aria-label="Diagram type" className="net-toggle">
            <button aria-pressed={!sequence} onClick={()=>setSequence(false)}><Stack />Network</button>
            <button aria-pressed={sequence} onClick={()=>setSequence(true)}><TreeStructure />Sequence</button>
          </div>
          <button title="Diagram only (D)" aria-label={focus?'Restore':'Diagram only'} className="icon ml-auto" aria-pressed={focus} onClick={()=>setFocus(!focus)}><Rows /></button>
          {document.fullscreenEnabled && <button title="Fullscreen (F)" aria-label="Fullscreen" className="icon" onClick={fullscreen}>{full?<ArrowsIn/>:<ArrowsOut/>}</button>}
        </div>
        <div className="net-canvas">
          {sequence ? <Sequence trace={trace} packets={packets} step={step} inspect={inspect} />
            : <Network trace={trace} active={active} clock={clock} />}
        </div>
        <Player hasOverview unit="Step" count={events.length+1} index={step}
          {...{playing, speed, setSpeed, play, seek}} />
      </section>
      <aside ref={details} className="net-detail surface" aria-label="Lesson details">
        <div className="net-detail-title">
          <h2>{lesson.title}</h2>
          {current ? <button className="text-link" onClick={()=>seek(0)}><CaretLeft/>Overview</button>
            : <span>{lesson.category}</span>}
        </div>
        <div className="net-copy" aria-live="polite">
          {current ? <>
            <span className="net-label">Stage {stages.findIndex(s=>s.stage===current.stage)+1} of {stages.length} · {current.stage}</span>
            <h3>{current.title}</h3>
          </> : <strong>{lesson.name}</strong>}
          <p>{current?.note ?? lesson.summary}</p>
          {active && <button className="active-transfer" data-tone={tone(active,trace)} onClick={()=>inspect(active.number-1)}>
            <span><b>{active.protocol}</b> {actors[active.from].label} → {actors[active.to].label}</span>
            <strong>{active.summary}{active.lost && ' · Lost'}</strong>
            <small>Packet {active.number} of {trace.packets.length} · {active.size} B</small>
          </button>}
          <div className="net-osi">
            <div>OSI layer <b>{lesson.osi} · {lesson.layer}</b></div>
            <div>{layers.map((name,i)=><span title={name} key={name} aria-current={i+1===lesson.osi}>{i+1}</span>)}</div>
          </div>
          <dl>{info.map(([name,value])=><div key={name}><dt>{name}</dt><dd>
            {name==='Standard' && /^RFC [0-9]+$/.test(String(value)) ?
              <a href={'https://www.rfc-editor.org/rfc/rfc'+String(value).slice(4)+'.html'} target="_blank" rel="noreferrer">{value}</a> : value}
          </dd></div>)}</dl>
        </div>
      </aside>
      <PacketLog {...{trace,packets,step,inspect}} />
      {inspection !== null && <Inspector packets={packets} index={inspection} move={inspect} close={close} />}
      {popup==='search' && <Search choose={item=>choose(item)} close={close} />}
      {popup==='keys' && <Modal title="Keyboard shortcuts" close={close}>
        <dl className="net-help">{shortcuts.map(([key,label])=><div key={key}><dt>{key}</dt><dd>{label}</dd></div>)}</dl>
      </Modal>}
    </main>
  )
}
