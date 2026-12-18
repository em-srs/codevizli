import { useState, useEffect, createContext, useContext, useRef } from 'react'
import type { ReactNode } from 'react'
import { BookmarkSimple, CheckCircle, X, ArrowRight } from '@phosphor-icons/react'
import { lessons } from './catalog'

type List = 'bookmarks' | 'completed'
type Progress = Record<List, string[]>
const empty: Progress = { bookmarks: [], completed: [] }
function read(): Progress {
  try {
    const value = JSON.parse(localStorage.getItem('srs:progress') || 'null')
    if (Array.isArray(value?.bookmarks) && Array.isArray(value.completed)) return value
  } catch {}
  return empty
}
// The OS course records completion on its last step and owns that storage key.
function readOsCompletions(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem('os-course:progress:v1') || 'null')
    if (Array.isArray(value?.done)) return value.done.map((key: string) => 'os:' + key)
  } catch {}
  return []
}
const ProgressContext = createContext({
  progress: empty,
  toggle: (_list: List, _id: string) => {},
  stored: true,
})
export const useProgress = () => useContext(ProgressContext)
export function Learning({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(read)
  const [osDone, setOsDone] = useState(readOsCompletions)
  const [stored, setStored] = useState(true)
  useEffect(() => {
    const sync = () => {
      setProgress(read())
      setOsDone(readOsCompletions())
    }
    window.addEventListener('storage', sync)
    window.addEventListener('pageshow', sync)
    return () => {
      window.removeEventListener('storage', sync)
      window.removeEventListener('pageshow', sync)
    }
  }, [])
  function toggle(list: List, id: string) {
    const current = progress[list]
    const next = {
      ...progress,
      [list]: current.includes(id) ? current.filter((key) => key !== id) : [...current, id],
    }
    setProgress(next)
    try {
      localStorage.setItem('srs:progress', JSON.stringify(next))
      setStored(true)
    } catch {
      setStored(false)
    }
  }
  return (
    <ProgressContext.Provider value={{ progress: { ...progress, completed: [...progress.completed, ...osDone] }, toggle, stored }}>
      {!stored && (
        <p role="status" className="text-center p-2">
          Browser storage is unavailable. Progress is temporary.
        </p>
      )}
      {children}
    </ProgressContext.Provider>
  )
}
export function Save({ lesson, complete = false }: { lesson: { id: string; title: string }; complete?: boolean }) {
  const { progress, toggle } = useProgress()
  const list = complete ? 'completed' : 'bookmarks'
  const active = progress[list].includes(lesson.id)
  const title = complete
    ? active
      ? 'Mark incomplete'
      : 'Mark complete'
    : active
      ? 'Remove bookmark'
      : 'Bookmark'
  return (
    <button
      title={title}
      aria-label={title + ' ' + lesson.title}
      aria-pressed={active}
      className={(complete ? 'outline-action' : 'icon') + (active ? ' saved' : '')}
      onClick={() => toggle(list, lesson.id)}
    >
      {complete ? (
        <>
          <CheckCircle weight={active ? 'fill' : 'regular'} />
          {active ? 'Completed' : 'Mark complete'}
        </>
      ) : (
        <BookmarkSimple weight={active ? 'fill' : 'regular'} />
      )}
    </button>
  )
}
export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} className="site-modal" aria-label={title} onCancel={close}>
      <div className="flex items-center justify-between gap-4 mb-4">
        <h2>{title}</h2>
        <button className="icon" aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}
const tour = [
  [
    'Explore the library',
    `Browse ${lessons.length} visualizers by topic or difficulty, or search for an algorithm by name.`,
    '/algorithms',
    'Open library',
  ],
  [
    'Control the steps',
    'Try your own numbers in Bubble Sort. Use the arrow keys to move between comparisons, or press Space to play.',
    '/visualizer/bubble-sort',
    'Try sorting',
  ],
  [
    'Trace a query',
    'Edit a PostgreSQL query and inspect the rows after each supported clause. Try a challenge to check your answer.',
    '/sql',
    'Explore SQL',
  ],
  [
    'Follow a packet',
    'Play a network exchange, switch to the sequence diagram and select a packet to inspect its fields.',
    '/protocols',
    'Open Protocol Visualizer',
  ],
  [
    'Inside an operating system',
    'Follow an animated lesson from the CPU to memory and storage. Use the arrow keys to step through each scene.',
    '/os',
    'Open OS Visualizer',
  ],
  [
    'Trace your own code',
    'Paste Python or JavaScript into the playground and choose Visualize. Inspect variables and the call stack as the program runs.',
    '/playground',
    'Open playground',
  ],
  [
    'Pick up where you left off',
    'Bookmark lessons to revisit them later. Use the Completed filter in the library to see the lessons you’ve finished.',
    '/algorithms?filter=saved',
    'View saved lessons',
  ],
]
export function Tour({ close }: { close: () => void }) {
  const [step, setStep] = useState(0)
  const [title, body, url, link] = tour[step]
  return (
    <Modal title={title} close={close}>
      <p>{body}</p>
      <a href={url} className="text-link mt-4">
        {link}
        <ArrowRight />
      </a>
      <div className="flex items-center justify-between mt-7">
        <button className="button" onClick={() => (step ? setStep(step - 1) : close())}>
          {step ? 'Back' : 'Skip tour'}
        </button>
        <span>
          {step + 1} / {tour.length}
        </span>
        <button
          className="primary"
          onClick={() => (step < tour.length - 1 ? setStep(step + 1) : close())}
        >
          {step === tour.length - 1 ? 'Done' : 'Next'}
        </button>
      </div>
    </Modal>
  )
}
