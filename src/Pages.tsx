import { useEffect, useState } from 'react'
import {
  ArrowUpRight,
  BookmarkSimple,
  CheckCircle,
  MagnifyingGlass,
  ArrowLeft,
} from '@phosphor-icons/react'
import { lessons, topics, topicKeys, byTopic, lessonUrl } from './catalog'
import type { Lesson, Topic } from './catalog'
import { Save, useProgress } from './learning'
import { osLessons } from './os/catalog'
import type { Protocol } from './protocols/catalog'

function CatalogCard({ item }: { item: Lesson }) {
  const done = useProgress().progress.completed.includes(item.id)
  return (
    <article className={'catalog-card ' + item.category}>
      <div className="flex items-center gap-3">
        <span className="category-label">{topics[item.category]}</span>
        {done && <CheckCircle size={18} className="saved" weight="fill" />}
        <div className="ml-auto">
          <Save lesson={item} />
        </div>
      </div>
      <h3>
        <a href={lessonUrl(item)}>
          {item.title}
          <ArrowUpRight size={18} />
        </a>
      </h3>
      <p>{item.summary}</p>
      <div className="stats">
        <span>{item.difficulty}</span>
        <span>
          Time <b>{item.time}</b>
        </span>
        <span>
          Space <b>{item.space}</b>
        </span>
      </div>
    </article>
  )
}

export function Library() {
  const { progress } = useProgress()
  const params = new URLSearchParams(location.search)
  const key = params.get('category') as Topic
  const [category, setCategory] = useState<Topic | ''>(topicKeys.includes(key) ? key : '')
  const [filter, setFilter] = useState(
    params.get('filter') === 'saved' ? 'saved' : params.get('filter') === 'done' ? 'done' : 'all',
  )
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState('')
  const result = lessons.filter(
    (item) =>
      (!category || item.category === category) &&
      (filter === 'all' ||
        (filter === 'saved' ? progress.bookmarks : progress.completed).includes(item.id)) &&
      (!level || item.difficulty === level) &&
      (item.title + ' ' + item.id + ' ' + topics[item.category] + ' ' + item.summary)
        .toLowerCase()
        .includes(query.toLowerCase().trim()),
  )
  const [protocols, setProtocols] = useState<Protocol[]>([])
  useEffect(() => {
    if (filter !== 'all' && !protocols.length) {
      import('./protocols/catalog').then(module => setProtocols(module.protocols))
    }
  }, [filter, protocols.length])
  const network = protocols.filter((item) =>
    !category && !level && filter !== 'all' &&
    (filter === 'saved' ? progress.bookmarks : progress.completed).includes('protocol:' + item.key) &&
    (item.title + ' ' + item.name + ' protocols ' + item.summary).toLowerCase().includes(query.toLowerCase().trim()),
  )
  const operatingSystems = osLessons.filter((item) =>
    !category && !level && filter !== 'all' &&
    (filter === 'saved' ? progress.bookmarks : progress.completed).includes(item.id) &&
    [item.title, item.type, item.summary].join(' ').toLowerCase().includes(query.toLowerCase().trim()),
  )
  const count = result.length + network.length + operatingSystems.length
  function update(topic: Topic | '', view: string) {
    setCategory(topic)
    setFilter(view)
    const params = new URLSearchParams()
    if (topic) params.set('category', topic)
    if (view !== 'all') params.set('filter', view)
    history.replaceState(null, '', '/algorithms' + (params.size ? '?' + params : ''))
  }
  return (
    <main className="page library">
      <h1>{filter === 'all' ? 'Algorithm library' : filter === 'saved' ? 'Saved lessons' : 'Completed lessons'}</h1>
      <div className="filter-row">
        <label className="search">
          <MagnifyingGlass size={20} />
          <input
            aria-label={filter === 'all' ? 'Search algorithms' : 'Search lessons'}
            placeholder={filter === 'all' ? 'Search algorithms and data structures' : 'Search lessons'}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select aria-label="Difficulty" value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="">All difficulties</option>
          {['Easy', 'Medium', 'Hard'].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <button
          aria-pressed={filter === 'saved'}
          onClick={() => update(category, filter === 'saved' ? 'all' : 'saved')}
        >
          <BookmarkSimple />
          Saved
        </button>
        <button
          aria-pressed={filter === 'done'}
          onClick={() => update(category, filter === 'done' ? 'all' : 'done')}
        >
          <CheckCircle />
          Completed
        </button>
      </div>
      <div className="topic-filters">
        <button aria-pressed={!category} onClick={() => update('', filter)}>
          All topics
        </button>
        {topicKeys.map((key) => (
          <button key={key} aria-pressed={category === key} onClick={() => update(key, filter)}>
            {topics[key]} <small>{byTopic(key).length}</small>
          </button>
        ))}
      </div>
      <p role="status" className="mb-4">
        {count} {count === 1 ? 'visualizer' : 'visualizers'}
      </p>
      <div className="topic-grid">
        {operatingSystems.map((item) => (
          <article key={item.id} className="catalog-card">
            <div className="flex items-center gap-3">
              <span className="category-label">OS Visualizer</span>
              {progress.completed.includes(item.id) && <CheckCircle size={18} className="saved" weight="fill" />}
              <div className="ml-auto"><Save lesson={item} /></div>
            </div>
            <h3><a href={item.href}>{item.title}<ArrowUpRight size={18} /></a></h3>
            <p>{item.topic} · {item.detail}</p>
          </article>
        ))}
        {network.map((item) => (
          <article key={item.key} className="catalog-card">
            <div className="flex items-center gap-3">
              <span className="category-label">Protocol Visualizer</span>
              {progress.completed.includes('protocol:' + item.key) && <CheckCircle size={18} className="saved" weight="fill" />}
              <div className="ml-auto"><Save lesson={{id: 'protocol:' + item.key, title: item.title}} /></div>
            </div>
            <h3><a href={'/protocols?lesson=' + item.key}>{item.title}<ArrowUpRight size={18} /></a></h3>
            <p>{item.summary}</p>
          </article>
        ))}
        {result.map((item) => (
          <CatalogCard key={item.id} item={item} />
        ))}
      </div>
      {!count && (
        <section className="empty">
          <h2>{filter === 'saved' ? 'No saved lessons here' : 'No matching lessons'}</h2>
          <p>
            {filter === 'saved'
              ? 'Use the bookmark on a lesson to keep it here.'
              : 'Try another search or clear the filters.'}
          </p>
          <button
            className="outline-action"
            onClick={() => {
              update('', 'all')
              setQuery('')
              setLevel('')
            }}
          >
            Show all algorithms
          </button>
        </section>
      )}
    </main>
  )
}

export function Missing() {
  return (
    <main className="page empty">
      <h1>Page not found</h1>
      <a href="/" className="text-link">
        <ArrowLeft />
        Back home
      </a>
    </main>
  )
}
