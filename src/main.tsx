import { lazy, Suspense, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BookmarkSimple, Compass, List, Moon, Sun, X } from '@phosphor-icons/react'
import '@fontsource-variable/geist'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import './style.css'
import './site.css'
import { Library, Missing } from './Pages'
import { Learning, Modal, Tour } from './learning'
import { findLesson } from './catalog'

const Home = lazy(() => import('./Home'))
const Playground = lazy(() => import('./Playground'))
const LessonPage = lazy(() => import('./Lesson'))
const Oop = lazy(() => import('./oop/Oop'))
const Protocols = lazy(() => import('./protocols/Protocols'))
const pathname = location.pathname.replace(/\/+$/, '') || '/'
const lesson = pathname.startsWith('/visualizer/') ? findLesson(pathname.split('/')[2]) : undefined
const nav = [
  ['/', 'Home'],
  ['/algorithms', 'Algorithms'],
  ['/sql', 'SQL Visualizer'],
  ['/protocols', 'Protocol Visualizer'],
  ['/oop', 'OOP Visualizer'],
  ['/os', 'OS Visualizer'],
  ['/playground', 'Playground'],
]
const title = lesson?.title ?? nav.find(([url]) => url === pathname)?.[1]
if (pathname !== '/') document.title = (title ?? 'Page not found') + ' · codevizli'

function Brand() {
  return (
    <a className="brand" href="/">
      <img src="/mark.svg" alt="" />
      codevizli
    </a>
  )
}

function App() {
  const [menu, setMenu] = useState(false)
  const [popup, setPopup] = useState('')
  const [light, setLight] = useState(() => {
    try {
      return localStorage.getItem('srs:theme') === 'light'
    } catch {
      return false
    }
  })
  function theme() {
    setLight(!light)
    try {
      localStorage.setItem('srs:theme', light ? 'dark' : 'light')
    } catch {}
  }
  const sql = pathname === '/sql'
  const workspace = sql || pathname === '/playground'
  const close = () => setPopup('')
  const active = lesson ? '/algorithms' : pathname
  return (
    <div className={'app ' + (light ? 'light' : '')}>
      <Learning>
        <header className="site-header">
          <div className="page nav-inner">
            <Brand />
            <nav className={menu ? 'opened' : ''} aria-label="Main">
              {nav.map(([url, label]) => (
                <a key={url} aria-current={active === url ? 'page' : undefined} href={url}>
                  {label}
                </a>
              ))}
            </nav>
            <div className="site-actions">
              <button className="icon" aria-label="Toggle theme" title="Toggle theme" onClick={theme}>
                {light ? <Moon /> : <Sun />}
              </button>
              <a
                className="icon"
                aria-label="Saved lessons"
                title="Saved lessons"
                href="/algorithms?filter=saved"
              >
                <BookmarkSimple />
              </a>
              <button
                className="outline-action tour"
                onClick={() => {
                  setPopup('tour')
                  setMenu(false)
                }}
              >
                <Compass />
                Take a tour
              </button>
              <button
                className="icon nav-toggle"
                aria-label="Navigation"
                aria-expanded={menu}
                onClick={() => setMenu(!menu)}
              >
                {menu ? <X /> : <List />}
              </button>
            </div>
          </div>
        </header>
        <Suspense fallback={<p className="page py-14">Loading {title ?? 'codevizli'}…</p>}>
          {pathname === '/' ? (
            <Home />
          ) : pathname === '/algorithms' ? (
            <Library />
          ) : pathname === '/protocols' ? (
            <Protocols />
          ) : pathname === '/oop' ? (
            <Oop />
          ) : lesson ? (
            <LessonPage lesson={lesson} />
          ) : workspace ? (
            <Playground sqlOnly={sql} />
          ) : (
            <Missing />
          )}
        </Suspense>
        {!workspace && (
          <footer>
            <div className="page">
              <Brand />
              <a href="/algorithms">Algorithms</a>
              <a href="/sql?tab=guide">SQL guide</a>
              <a href="/protocols">Protocol Visualizer</a>
              <a href="/os">OS Visualizer</a>
              <button onClick={() => setPopup('tour')}>Tour</button>
              <button onClick={() => setPopup('about')}>About</button>
              <button onClick={() => setPopup('privacy')}>Privacy</button>
              <button onClick={() => setPopup('feedback')}>Feedback</button>
            </div>
          </footer>
        )}
        {popup === 'tour' && <Tour close={close} />}
        {popup === 'about' && (
          <Modal title="About codevizli" close={close}>
            <p>
              codevizli is a free, interactive learning space for algorithms, data structures, operating systems, networking and SQL.
              Explore the algorithm library or use the playground to trace your own code.
            </p>
          </Modal>
        )}
        {popup === 'privacy' && (
          <Modal title="Your data" close={close}>
            <p>
              Your drafts, bookmarks, theme and progress are stored in this browser. Clear site data to
              remove them. Code execution and the temporary PostgreSQL database run on your device.
            </p>
          </Modal>
        )}
        {popup === 'feedback' && <Feedback close={close} />}
      </Learning>
    </div>
  )
}

function Feedback({ close }: { close: () => void }) {
  const [text, setText] = useState('')
  const email = import.meta.env.VITE_FEEDBACK_EMAIL || ''
  return (
    <Modal title="Share feedback" close={close}>
      <label>
        What could we improve?
        <textarea
          className="feedback"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Describe a bug or suggest a lesson"
        />
      </label>
      <p className="mb-5">
        {email
          ? 'Review your note in your email app.'
          : 'Choose a recipient in your email app to send your note.'}
      </p>
      <button
        className="primary"
        disabled={!text.trim()}
        onClick={() => {
          location.href =
            'mailto:' +
            email +
            '?subject=codevizli%20feedback&body=' +
            encodeURIComponent(text + '\n\nPage: ' + pathname)
        }}
      >
        Open email draft
      </button>
    </Modal>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
