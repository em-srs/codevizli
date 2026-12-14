import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { CaretDown, CaretRight, Check, MagnifyingGlass, X } from '@phosphor-icons/react'
import { Modal, useProgress } from '../learning'
import { categories, protocols, progressItem } from './catalog'
import type { Category, Protocol } from './catalog'
import type { Timeline } from './lessons'

export function Search({ choose, close }: { choose: (p: Protocol) => void; close: () => void }) {
  const [q, setQ] = useState('')
  const [cursor, setCursor] = useState(0)
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g,'')
  const hits = protocols.filter(p => normalize([p.title,p.name,p.transport,p.reference,p.key].join(' ')).includes(normalize(q)))
  const list = useRef<HTMLDivElement>(null)
  const search = useRef<HTMLInputElement>(null)
  useEffect(() => { search.current?.focus() }, [])
  useLayoutEffect(() => {
    list.current?.children[cursor]?.scrollIntoView({ block: 'nearest' })
  }, [cursor,q])
  return (
    <Modal title="Search protocols" close={close}>
      <div className="proto-search">
        <label>
          <MagnifyingGlass />
          <input ref={search} aria-label="Search protocols" placeholder="Name, port or standard" type="search" value={q}
            onChange={e=>{setQ(e.target.value);setCursor(0)}}
            onKeyDown={e=>{
              if (!hits.length) return
              if (e.key==='Enter') choose(hits[cursor])
              else if (['ArrowDown','ArrowUp'].includes(e.key)) {
                e.preventDefault()
                setCursor((cursor+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length)
              }
            }} />
        </label>
        <div ref={list}>
          {hits.map((p,i)=><button key={p.key} aria-current={cursor===i} onClick={()=>choose(p)}>
            <strong>{p.title}</strong><span>{p.name}</span>
          </button>)}
          {!hits.length && <p className="p-4">No matches. Try a name like DNS or a port like 443.</p>}
        </div>
      </div>
    </Modal>
  )
}

export function Library({ lesson, trace, step, choose, seek, close, category, filter, collapsed, toggle }: {
  lesson: Protocol; trace: Timeline; step: number; choose: (p: Protocol) => void
  seek: (step: number) => void; close: () => void; category: Category; filter: (value: Category) => void
  collapsed: boolean; toggle: () => void
}) {
  const { progress } = useProgress()
  const [seen, setSeen] = useState<string[]>(()=>{
    try {
      const ids = JSON.parse(localStorage.getItem('codevizli:protocols:seen') ?? '[]')
      if (Array.isArray(ids)) return ids
    } catch {}
    return []
  })
  useEffect(()=>{
    if (!step || seen.includes(lesson.key)) return
    const ids = [...seen,lesson.key]
    setSeen(ids)
    try {localStorage.setItem('codevizli:protocols:seen',JSON.stringify(ids))} catch {}
  }, [seen,step,lesson])
  const scroll = useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{
    const list = scroll.current!
    const row = list.querySelector<HTMLElement>('.selected-proto')
    const align = () => {
      if (!list.clientHeight) return
      const rowHeight = row?.querySelector('.net-pick')?.clientHeight ?? 44
      list.scrollTop = row ? row.offsetTop - Math.min(rowHeight * 2, Math.max(0, list.clientHeight - row.clientHeight)) : 0
    }
    align()
    const observer = new ResizeObserver(align)
    observer.observe(list)
    return () => observer.disconnect()
  },[lesson,category])
  useLayoutEffect(()=>{
    const list = scroll.current!
    const stage = list.querySelector<HTMLElement>('[aria-current=step]')
    if (!stage) return
    const { top, bottom } = stage.getBoundingClientRect()
    const rect = list.getBoundingClientRect()
    if (top < rect.top || bottom > rect.bottom) list.scrollTop += top - rect.top - 64
  },[step,collapsed])
  const items = (group: Category) => protocols.filter(p=>group==='All'||p.category===group)
  return (
    <aside className="net-library surface" aria-label="Protocol library">
      <div className="flex items-center justify-between">
        <h2>Protocol library</h2>
        <button className="icon drawer-close" aria-label="Close protocols" onClick={close}><X /></button>
      </div>
      <div className="net-tabs" role="group" aria-label="Protocol groups">
        {categories.map(group=><button key={group} aria-pressed={group===category} onClick={()=>filter(group)}>
          {group} <small>{items(group).length}</small>
        </button>)}
      </div>
      <div className="net-list" ref={scroll}>
        {items(category).map(p=>{
          const selected = p===lesson
          const open = selected && !collapsed
          const done = progress.completed.includes(progressItem(p).id)
          return (
            <div key={p.key} className={selected?'selected-proto':''}>
              <button className="net-pick" aria-expanded={open} onClick={()=>selected ? toggle() : choose(p)}>
                <i className={done?'done':seen.includes(p.key)?'seen':''} title={done?'Completed':seen.includes(p.key)?'In progress':'New'}>
                  {done && <Check weight="bold" />}
                </i>
                <span><strong>{p.title}</strong><span>{p.name}</span></span>
                {open ? <CaretDown weight="bold" /> : <CaretRight weight="bold" />}
              </button>
              {open && <ol className="net-stages">
                {trace.stages.map(({stage,step:start},i)=>{
                  const first = trace.events[start-1]
                  return <li key={stage}>
                    <button aria-current={trace.events[step-1]?.stage===stage?'step':undefined}
                      onClick={()=>{seek(start);close()}}>
                      <b>{i+1}</b><span><strong>{stage}</strong>{first.subtitle ?? first.title}</span>
                    </button>
                  </li>
                })}
              </ol>}
            </div>
          )
        })}
      </div>
    </aside>
  )
}
