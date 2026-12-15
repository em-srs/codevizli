import { useEffect, useRef, useState } from 'react'
import { CaretDown, List, MagnifyingGlass, SidebarSimple, X } from '@phosphor-icons/react'
import { groups, lessons } from './catalog'
import type { Lesson } from './lessons'

const topics = groups.filter(group => group !== 'All').map(name => ({
  name,
  items: lessons.filter(lesson => lesson.group === name),
}))

type Props = { selected: Lesson; onSelect: (lesson: Lesson) => void }

export default function LessonBrowser({ selected, onSelect }: Props) {
  const [expanded, setExpanded] = useState([selected.group])
  const [query, setQuery] = useState('')
  const [hidden, setHidden] = useState(false)
  const [compact, setCompact] = useState(() => matchMedia('(max-width: 1050px)').matches)
  const dialog = useRef<HTMLDialogElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const term = query.toLowerCase().trim()
  const visible = topics.map(({ name, items }) => ({
    name,
    items: items.filter(l => [name, l.title, l.language, l.summary, l.id].join(' ').toLowerCase().includes(term)),
  })).filter(group => group.items.length)
  const count = visible.reduce((total, group) => total + group.items.length, 0)

  useEffect(() => {
    const media = matchMedia('(max-width: 1050px)')
    const resize = () => {
      dialog.current?.close()
      setCompact(media.matches)
    }
    media.addEventListener('change', resize)
    return () => media.removeEventListener('change', resize)
  }, [])

  function revealSelection() {
    const container = list.current
    const active = container?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!container || !active) return
    const bounds = container.getBoundingClientRect()
    const row = active.getBoundingClientRect()
    if (row.bottom > bounds.bottom || row.top < bounds.top) {
      container.scrollTop += row.top - bounds.top - (bounds.height - row.height) / 2
    }
  }
  useEffect(() => {
    if (!term) revealSelection()
    else if (list.current) list.current.scrollTop = 0
  }, [term, selected, hidden, compact])

  function close() {
    if (compact) dialog.current?.close()
    else setHidden(true)
  }

  const library = (
    <nav className="oop-library" aria-label="OOP lessons">
      <div className="oop-library-head">
        <h2>Lessons</h2>
        <small aria-live="polite">{count}</small>
        <button className="icon" onClick={close} aria-label="Hide lessons" title="Hide lessons">
          {compact ? <X /> : <SidebarSimple />}
        </button>
      </div>
      <div className="oop-search">
        <MagnifyingGlass size={17} />
        <input ref={search} value={query} onChange={e => setQuery(e.target.value)}
          aria-label="Search OOP lessons" placeholder="Search lessons" />
        {query && <button aria-label="Clear search" onClick={() => {
          setQuery('')
          search.current?.focus()
        }}><X /></button>}
      </div>
      <div className="oop-topics" ref={list}>
        {visible.map(({ name, items }) => {
          const open = !!term || expanded.includes(name)
          return (
            <div className="oop-topic" key={name}>
              <button className="oop-topic-toggle" aria-expanded={open} disabled={!!term}
                onClick={() => setExpanded(open ? expanded.filter(g => g !== name) : [...expanded, name])}>
                <CaretDown size={14} />
                {name}
                <small>{items.length}</small>
              </button>
              {open && items.map(lesson => (
                <button key={lesson.id} className="oop-lesson" title={lesson.summary}
                  aria-current={lesson === selected ? 'page' : undefined}
                  onClick={() => {
                    if (!expanded.includes(name)) setExpanded([...expanded, name])
                    setQuery('')
                    if (lesson !== selected) onSelect(lesson)
                    if (compact) close()
                  }}>
                  <span>{lesson.title}</span><small>{lesson.language}</small>
                </button>
              ))}
            </div>
          )
        })}
        {!count && <p className="oop-no-results">No matching lessons. Try a topic or language.</p>}
      </div>
    </nav>
  )
  if (!compact && !hidden) return <aside className="surface oop-rail">{library}</aside>
  return (
    <>
      <button className="outline-action oop-show" onClick={() => {
        if (compact) {
          dialog.current?.showModal()
          revealSelection()
        } else setHidden(false)
      }}>
        <List /> Lessons
      </button>
      {compact && (
        <dialog ref={dialog} aria-label="Choose a lesson" className="oop-drawer"
          onClick={e => { if (e.target === e.currentTarget) close() }}>
          {library}
        </dialog>
      )}
    </>
  )
}
