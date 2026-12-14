import { useEffect, useMemo, useState } from 'react'
import { ArrowCounterClockwise, ArrowUpRight, CaretDown, Pause, Play, SkipForward } from '@phosphor-icons/react'
import { dijkstra } from './algorithms.js'
import { lessons, lessonUrl, record, type Step } from './catalog'

// Each open tile connects to its orthogonal neighbors. Digits are the heights of walls.
const terrain = [
  '..345...3...',
  '.24.4..3...B',
  '..3.2..4.11.',
  '3..4.....1..',
  '...32.1...2.',
  '.34.2..22...',
  '.2....12..3.',
  '...11.1.3...',
  'A..1..2...2.',
  '...1...32...',
]
const width = terrain[0].length
const grid = terrain.join('')
const start = grid.indexOf('A')
const end = grid.indexOf('B')
const tiles = [...grid].map((mark, id) => {
  const x = id % width
  const y = Math.floor(id / width)
  const wall = Number(mark) || 0
  const neighbors = [id - width, id + width, id + 1, id - 1].filter(n =>
    grid[n] && !Number(grid[n]) && Math.abs(n % width - x) <= 1,
  )
  return { id, mark, wall, neighbors, x: 273 + (x - y) * 26, y: 78 + (x + y) * 13 }
})
const edges = tiles.flatMap(t => t.wall ? [] : t.neighbors.map(n => [t.id, n, 1]))
const distances: number[] = dijkstra({ edges, start, size: tiles.length }, () => {})
const route = [end]
while (route[0] !== start) {
  const current = route[0]
  const previous = tiles[current].neighbors.find(n => distances[n] === distances[current] - 1)
  if (previous === undefined) break
  route.unshift(previous)
}
const depthOrder = [...tiles].sort((a, b) => a.y - b.y)
const demos = [lessons.find(l => l.id === 'dijkstra')!, ...lessons.slice(0, 4)]
const searchSteps = distances[end]
const lastFrame = searchSteps + route.length - 1

function PathDemo({ frame }: { frame: number }) {
  const retrace = frame - searchSteps
  const path = new Set(retrace < 0 ? [start] : [start, ...route.slice(-retrace - 1)])
  const note = retrace < 0 ? 'Exploring tiles within ' + frame + (frame === 1 ? ' move of A' : ' moves of A')
    : retrace < route.length - 1 ? 'Tracing the shortest path back from B'
    : 'Shortest path from A to B in ' + searchSteps + ' moves'
  return (
    <svg className="path-map" viewBox="0 0 600 390" role="img" aria-label={'Dijkstra’s algorithm. ' + note}>
      <defs>
        <pattern id="iso-grid" patternUnits="userSpaceOnUse" width="52" height="26" x="13" y="13">
          <path d="M0 13 26 0 52 13 26 26Z" fill="none" stroke="var(--track)" strokeWidth=".8" />
        </pattern>
        <radialGradient id="edge-fade">
          <stop offset=".45" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="grid-fade">
          <ellipse cx="300" cy="220" rx="435" ry="225" fill="url(#edge-fade)" />
        </mask>
        <linearGradient id="block-top" x2=".4" y2="1">
          <stop stopColor="var(--stone-top)" />
          <stop offset="1" stopColor="var(--stone-edge)" />
        </linearGradient>
        <linearGradient id="block-front" x2="0" y2="1">
          <stop stopColor="var(--stone-front)" />
          <stop offset="1" stopColor="var(--stone-bottom)" />
        </linearGradient>
      </defs>
      <rect x="-140" y="-60" width="900" height="510" fill="url(#iso-grid)" mask="url(#grid-fade)" />
      <g stroke="var(--muted)" strokeWidth="1" opacity=".7">
        {[[65,104],[481,78],[117,286],[429,312],[559,247],[13,234]].map(([x,y]) =>
          <path key={x} transform={'translate('+x+' '+y+')'} d="M-5 0H5 M0 -5V5" />)}
      </g>
      {depthOrder.map(({ id, wall, x, y }) => {
        const onPath = path.has(id)
        const exploring = !wall && frame <= searchSteps && distances[id] <= frame
        const front = exploring && distances[id] === frame
        const kind = onPath || front ? 'route' : wall ? 'wall' : exploring ? 'visited' : 'floor'
        const h = 13 + (onPath || front ? 10 : [0, 9, 24, 42, 66, 88][wall])
        return (
          <g key={id} className={'map-tile ' + kind} transform={'translate('+x+' '+(y-h+13)+')'}>
            <path d={'M-25 0 0 12.5v'+h+'l-25 -12.5Z'} fill="var(--left)" />
            <path d={'M25 0 0 12.5v'+h+'l25 -12.5Z'} fill="var(--right)" />
            <path d="M-25 0 0-12.5 25 0 0 12.5Z" fill="var(--top)" />
            {wall > 0 && Array.from({length: wall - 1}, (_, i) =>
              <path key={i} d="M-25 0 0 12.5 25 0" fill="none" transform={'translate(0 '+(22*(i+1))+')'} opacity=".48" />)}
          </g>
        )
      })}
      {retrace > 0 && (
        <polyline
          points={route.slice(-retrace - 1).map(id => tiles[id].x + ',' + (tiles[id].y - 10)).join(' ')}
          stroke="#405d22"
          strokeDasharray="3 6.7"
          strokeLinecap="round"
          strokeWidth="2"
          fill="none"
          opacity=".76"
        />
      )}
      {[start, end].map(id => {
        const { x, y, mark } = tiles[id]
        return (
          <g key={id} transform={'translate('+x+' '+(path.has(id) ? y - 10 : y)+')'} className="map-pin">
            <ellipse rx="9" ry="4.5" fill="var(--bg)" stroke="var(--accent)" strokeWidth="2" />
            <path d="M0 0V-50" stroke="var(--accent)" strokeWidth="2" />
            <rect x="-16" y="-76" width="32" height="32" rx="8" fill="var(--accent)" />
            <text y="-54" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--ink)">{mark}</text>
          </g>
        )
      })}
    </svg>
  )
}

function Bars({ step, complete }: { step: Step; complete: boolean }) {
  const positions = step.values.map((v, i) => ({ x: 58 + i * 69, y: 282 - v * 2.4 }))
  const [first, second] = step.active
  const left = positions[Math.min(first, second)]
  const right = positions[Math.max(first, second)]
  return (
    <svg viewBox="0 0 600 340" role="img" aria-label={step.note}>
      <defs>
        <linearGradient id="face" x1="0" x2="0.2" y1="0" y2="1">
          <stop stopColor="#62a284" />
          <stop offset="1" stopColor="#163d34" />
        </linearGradient>
        <linearGradient id="side" x2="0" y2="1">
          <stop stopColor="#306950" />
          <stop offset="1" stopColor="#112920" />
        </linearGradient>
        <linearGradient id="on" x2="0.2" y2="1">
          <stop stopColor="#d8ff92" />
          <stop offset="1" stopColor="#7aba36" />
        </linearGradient>
        <linearGradient id="onSide" x2="0" y2="1">
          <stop stopColor="#94da44" />
          <stop offset="1" stopColor="#4d8b2e" />
        </linearGradient>
        <radialGradient id="fade">
          <stop offset=".4" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="floor">
          <ellipse cx="300" cy="262" rx="400" ry="130" fill="url(#fade)" />
        </mask>
        <pattern id="tiles" width="68" height="32" patternUnits="userSpaceOnUse">
          <path
            d="M0 16L34 0 68 16 34 32Z"
            fill="none"
            stroke="#77b98a"
            strokeOpacity=".33"
            strokeWidth=".8"
          />
        </pattern>
        <marker
          id="tip"
          viewBox="0 0 10 10"
          refX="7"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M0 0L9 5 0 10" fill="none" stroke="var(--accent)" strokeWidth="1.5" />
        </marker>
      </defs>
      <rect x="-150" width="900" height="360" fill="url(#tiles)" mask="url(#floor)" />
      {positions.map(({ x, y }, i) => {
        const value = step.values[i]
        const hot = step.active.includes(i) || complete
        const h = 282 - y
        return (
          <g
            key={value + '-' + step.values.slice(0, i).filter((v) => v === value).length}
            className={'prism ' + (hot ? 'lit' : '')}
            style={{ transform: 'translate(' + x + 'px,' + y + 'px)' }}
            strokeLinejoin="round"
            strokeWidth="1"
            stroke={hot ? '#cdff81' : '#69997f'}
          >
            <path
              d={'M-28 0 L0 14 V' + (h + 14) + ' L-28 ' + h + 'Z'}
              fill={hot ? 'url(#on)' : 'url(#face)'}
            />
            <path
              d={'M0 14 L28 0 V' + h + ' L0 ' + (h + 14) + 'Z'}
              fill={hot ? 'url(#onSide)' : 'url(#side)'}
            />
            <path d="M-28 0L0 -14 28 0 0 14Z" fill={hot ? '#dbff99' : '#8ac4a2'} />
            <text
              y="-28"
              textAnchor="middle"
              stroke="none"
              fill={hot ? 'var(--accent)' : 'var(--secondary)'}
            >
              {value}
            </text>
          </g>
        )
      })}
      {left && right && left !== right && (
        <path
          d={
            'M' +
            left.x +
            ' ' +
            (left.y - 53) +
            ' Q' +
            (left.x + right.x) / 2 +
            ' ' +
            (Math.min(right.y, left.y) - 115) +
            ' ' +
            right.x +
            ' ' +
            (right.y - 53)
          }
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeDasharray="5 4"
          markerStart="url(#tip)"
          markerEnd="url(#tip)"
        />
      )}
    </svg>
  )
}

export function HeroDemo() {
  const [choice, setChoice] = useState(0)
  const [index, setIndex] = useState(lastFrame)
  const [playing, setPlaying] = useState(false)
  const item = demos[choice]
  const steps = useMemo(() => choice === 0 ? [] :
    record(item, { input: '64, 32, 88, 48, 72, 24, 56, 40', target: '' }).steps,
    [choice, item],
  )
  const last = choice === 0 ? lastFrame : steps.length - 1
  useEffect(() => {
    if (!playing) return
    const tick = window.setTimeout(() => {
      setIndex(index + 1)
      if (index + 1 === last) setPlaying(false)
    }, choice === 0 ? 170 : 650)
    return () => clearTimeout(tick)
  }, [choice, index, last, playing])

  function seek(value: number) {
    setPlaying(false)
    setIndex(value)
  }
  return (
    <div className="hero-demo">
      <div className="demo-scene">
        {choice === 0 ? <PathDemo frame={index} /> : <Bars step={steps[index]} complete={index === last} />}
      </div>
      <div className="demo-toolbar flex items-center">
        <button
          className="play"
          aria-label={playing ? 'Pause demo' : 'Play demo'}
          onClick={() => {
            if (index === last) setIndex(0)
            setPlaying(!playing)
          }}
        >
          {playing ? <Pause weight="fill" /> : <Play weight="fill" />}
        </button>
        <button className="icon" title="Next demo step" aria-label="Next demo step" onClick={() => seek((index + 1) % (last + 1))}>
          <SkipForward weight="fill" />
        </button>
        <button className="icon" title="Reset demo" aria-label="Reset demo" onClick={() => seek(0)}>
          <ArrowCounterClockwise />
        </button>
        <label className="relative flex items-center">
          {item.title} <CaretDown />
          <select aria-label="Demo algorithm" value={choice} onChange={e => {
            setChoice(+e.target.value)
            seek(+e.target.value === 0 ? lastFrame : 1)
          }}>
            {demos.map((lesson, i) => <option key={lesson.id} value={i}>{lesson.title}</option>)}
          </select>
        </label>
        <a href={lessonUrl(item)} aria-label={'Open ' + item.title} title="Open full lesson"><ArrowUpRight /></a>
      </div>
    </div>
  )
}
