import { useRef, useState } from 'react'
import {
  ArrowDown, ArrowUpRight, BookmarkSimple, CaretDown, CaretLeft, CaretRight,
  CheckCircle, MagnifyingGlass, X,
} from '@phosphor-icons/react'
import { lessons, lessonUrl, topics, topicKeys } from './catalog'
import { categories, protocols, protocolUrl, progressItem } from './protocols/catalog'
import { Save, useProgress } from './learning'
import { lessons as oopLessons } from './oop/catalog.ts'
import { osLessons } from './os/catalog'
import { HeroDemo } from './Artwork'
import './home.css'

const labs = [
  {
    name: 'OOP Visualizer', href: '/oop',
    copy: 'Explore '+oopLessons.length+' guided Java and C++ lessons with connected class diagrams, object state and method dispatch.',
    art: <><rect x="35" y="5" width="50" height="24" rx="4" /><path d="M60 29v14M25 43h70M25 43v9M95 43v9" /><rect x="5" y="52" width="40" height="22" rx="4" /><rect x="75" y="52" width="40" height="22" rx="4" /></>,
  },
  {
    name: 'Algorithms', href: '/algorithms',
    copy: 'Try your own inputs and edit graphs across ' + lessons.length + ' algorithm and data structure lessons.',
    art: [24, 43, 17, 56, 34, 47, 27].map((h, i) =>
      <rect key={i} x={5 + i * 17} y={66 - h} width="11" height={h} rx="2"
        fill={i === 3 || i === 4 ? 'currentColor' : 'var(--wash)'} />),
  },
  {
    name: 'SQL Visualizer', href: '/sql',
    copy: 'Run PostgreSQL queries on sample databases. See which rows survive each clause.',
    art: <>
      <rect x="6" y="9" width="78" height="53" rx="5" fill="var(--bg)" />
      <path d="M6 24H84 M6 37H84 M6 50H84 M28 9V62 M57 9V62" opacity=".6" />
      <path d="M6 15Q6 9 12 9H78Q84 9 84 15V24H6Z" fill="var(--wash)" />
      <path d="M13 17H20 M35 17H49 M64 17H76" />
      <g fill="var(--bg)">
        {[49,38,27].map(y => <g key={y} transform={'translate(91 '+y+')'}>
          <path d="M-20 0V11A20 7 0 0 0 20 11V0Z" />
          <ellipse rx="20" ry="7" />
          <ellipse rx="20" ry="7" fill="var(--wash)" />
          <path d="M-14 9l2 .8" />
        </g>)}
      </g>
    </>,
  },
  {
    name: 'Protocol Visualizer', href: '/protocols',
    copy: 'Follow packets across a network and inspect messages in ' + protocols.length + ' protocol simulations.',
    art: <>
      <path d="M12 42 47 14 106 24 73 61 12 42 M47 14 73 61" strokeDasharray="4 4" opacity=".7" />
      <path d="M12 42 47 14 106 24" />
      {[[12,42],[47,14],[73,61],[106,24]].map(([x,y], i) =>
        <g key={x} transform={'translate('+x+' '+y+')'}>
          <circle r="10" fill="var(--bg)" />
          <circle r="5" fill={i===2 ? 'var(--wash)' : 'currentColor'} />
        </g>)}
      <rect x="73" y="15" width="10" height="8" rx="2" transform="rotate(10 78 19)" fill="var(--bg)" />
    </>,
  },
  {
    name: 'OS Visualizer', href: '/os',
    copy: 'Follow processes through the CPU, memory and storage in ' + osLessons.length + ' animated operating system lessons.',
    art: <>
      <path d="M4 38h23m64 0h25M60 3v15m0 40v16" />
      <path d="M24 38 60 17 96 38v9L60 68 24 47Z" fill="var(--wash)" />
      <path d="M24 38 60 59 96 38M60 59v9" />
      <path d="M24 29 60 8 96 29v9L60 59 24 38Z" fill="var(--bg)" />
      <path d="M24 29 60 50 96 29M60 50v9" />
      <path d="M24 29 60 8 96 29 60 50Z" fill="var(--wash)" />
      <text x="60" y="34" fontSize="15" fontWeight="600" textAnchor="middle" fill="currentColor" stroke="none">OS</text>
      {[[4,38],[116,38],[60,3],[60,74]].map(([x,y]) =>
        <circle key={x+'-'+y} cx={x} cy={y} r="2.5" fill="var(--bg)" />)}
    </>,
  },
  {
    name: 'Code Playground', href: '/playground',
    copy: 'Run Python or JavaScript line by line. Inspect variables and the call stack as they change.',
    art: <>
      <rect x="6" y="7" width="100" height="62" rx="6" fill="var(--wash)" />
      <path d="M6 21H106 M30 21V69" opacity=".6" />
      {[14,21,28].map(x => <circle key={x} cx={x} cy="14" r="1.2" fill="currentColor" />)}
      <rect x="5" y="39" width="102" height="13" fill="currentColor" opacity=".24" />
      <path d="M15 42 20 45.5 15 49Z M40 31H51 M57 31H85 M48 45H67 M73 45H91 M40 59H58" strokeWidth="2.5" />
    </>,
  },
]

const entries = [
  ...lessons.map(item => ({
    ...item, href: lessonUrl(item), type: 'Algorithms', topic: topics[item.category], detail: item.difficulty,
  })),
  ...protocols.map(item => ({
    ...progressItem(item), href: protocolUrl(item), type: 'Protocols', topic: item.category,
    detail: item.layer, summary: item.name + ' ' + item.summary,
  })),
  ...osLessons,
]
const highlights = ['binary-search', 'protocol:http', 'merge-sort', 'protocol:dns', 'bfs', 'protocol:tcp']
const featured = highlights.map(id => entries.find(item => item.id === id)!)
const library = [...featured, ...entries.filter(item => !highlights.includes(item.id))]
const pageSize = 6

function LessonIndex() {
  const { progress } = useProgress()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All lessons')
  const [offset, setOffset] = useState(0)
  const found = library.filter(item =>
    (filter === 'All lessons' || item.type === filter || item.topic === filter) &&
    [item.title, item.id, item.type, item.topic, item.detail, item.summary].join(' ').toLowerCase().includes(query.toLowerCase().trim()),
  )
  const input = useRef<HTMLInputElement>(null)
  function clear() {
    setQuery('')
    setOffset(0)
    input.current?.focus()
  }
  return (
    <section id="lesson-index" className="lesson-index" aria-labelledby="index-heading">
      <div className="index-title flex items-center justify-between flex-wrap gap-4">
        <h2 id="index-heading">Lesson library</h2>
        <div className="index-tools flex items-center gap-3">
          <div className="index-search flex items-center gap-2">
            <MagnifyingGlass size={18} />
            <input ref={input} aria-label="Search lessons" placeholder="Search lessons" value={query}
              onChange={e => { setQuery(e.target.value); setOffset(0) }} />
            {query && <button aria-label="Clear search" onClick={clear}><X /></button>}
          </div>
          <label className="outline-action relative">
            {filter} <CaretDown />
            <select aria-label="Filter lessons" value={filter} onChange={e => { setFilter(e.target.value); setOffset(0) }}>
              <option>All lessons</option>
              <option>Algorithms</option>
              <option>Protocols</option>
              <option>Operating systems</option>
              <optgroup label="Algorithm topics">
                {topicKeys.map(key => <option key={key}>{topics[key]}</option>)}
              </optgroup>
              <optgroup label="Protocol groups">
                {categories.slice(1).map(group => <option key={group}>{group}</option>)}
              </optgroup>
            </select>
          </label>
        </div>
      </div>
      <div className="index-rows">
        {found.slice(offset, offset + pageSize).map(item =>
          <div key={item.id} className="index-row flex items-center">
            <a href={item.href}>
              <span className="flex items-center gap-2">
                {item.title}
                {progress.completed.includes(item.id) && <CheckCircle aria-label="Completed" className="saved" weight="fill" />}
              </span>
              <span>{item.type === 'Protocols' ? 'Protocols' : item.topic}</span>
              <span>{item.detail}</span>
              <ArrowUpRight />
            </a>
            <Save lesson={item} />
          </div>)}
        {!found.length && <div className="flex flex-wrap gap-3 py-10">
          <p>No lessons match this search.</p>
          <button className="text-link" onClick={() => { setFilter('All lessons'); clear() }}>Show all lessons</button>
        </div>}
      </div>
      <div className="index-foot flex items-center justify-between gap-3 flex-wrap">
        <a className="flex items-center gap-2" href="/algorithms?filter=saved">
          <BookmarkSimple /> Saved lessons{progress.bookmarks.length > 0 && ' (' + progress.bookmarks.length + ')'}
        </a>
        <div className="flex items-center gap-2">
          <span role="status">{found.length ? (offset + 1) + '–' + Math.min(offset + pageSize, found.length) + ' of ' + found.length : '0 lessons'}</span>
          <button className="icon" aria-label="Previous lessons" disabled={!offset} onClick={() => setOffset(offset - pageSize)}><CaretLeft /></button>
          <button className="icon" aria-label="Next lessons" disabled={offset + pageSize >= found.length} onClick={() => setOffset(offset + pageSize)}><CaretRight /></button>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <main className="page home">
      <section className="home-hero grid items-center">
        <div className="hero-copy">
          <h1>Computer science,<br /><em>visualized.</em></h1>
          <p>Explore algorithms, operating systems, SQL queries and network requests. Trace your own Python or JavaScript right in your browser.</p>
          <div className="home-actions flex items-center gap-3 flex-wrap">
            <a href="#workspaces" className="primary">Explore labs <ArrowDown weight="bold" /></a>
            <a href="/playground" className="outline-action">Open playground <ArrowUpRight /></a>
          </div>
        </div>
        <HeroDemo />
      </section>
      <section id="workspaces" aria-labelledby="lab-heading">
        <div className="lab-heading flex items-center justify-between gap-4">
          <h2 id="lab-heading">Interactive labs</h2>
          <a className="text-link" href="#lesson-index">Browse {library.length} lessons <ArrowDown /></a>
        </div>
        <div className="home-labs grid">
          {labs.map(lab => (
            <a href={lab.href} key={lab.href}>
              <svg viewBox="0 0 124 78" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{lab.art}</svg>
              <h3 className="flex items-center gap-2">{lab.name}<ArrowUpRight /></h3>
              <p>{lab.copy}</p>
            </a>
          ))}
        </div>
      </section>
      <LessonIndex />
    </main>
  )
}
