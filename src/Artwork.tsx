import { useState, useEffect, useMemo } from 'react'
import { Play, Pause, ArrowCounterClockwise, SkipForward, CaretDown } from '@phosphor-icons/react'
import { lessons, record } from './catalog'
import type { Topic } from './catalog'

export function SortDemo() {
  const [choice, setChoice] = useState(0)
  const [index, setIndex] = useState(1)
  const [playing, setPlaying] = useState(false)
  const steps = useMemo(
    () => record(lessons[choice], { input: '64, 32, 88, 48, 72, 24, 56, 40', target: '' }).steps,
    [choice],
  )
  const step = steps[index]
  useEffect(() => {
    if (!playing) return
    const tick = setTimeout(() => {
      if (index === steps.length - 1) setPlaying(false)
      else setIndex(index + 1)
    }, 720)
    return () => clearTimeout(tick)
  }, [index, playing, steps])
  const positions = step.values.map((v, i) => ({ x: 58 + i * 69, y: 282 - v * 2.4 }))
  const [first, second] = step.active
  const left = positions[Math.min(first, second)]
  const right = positions[Math.max(first, second)]
  return (
    <div className="demo">
      <svg viewBox="0 0 600 340" role="img" aria-label={lessons[choice].title + ' · ' + step.note}>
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
          const hot = step.active.includes(i) || index === steps.length - 1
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
      <div className="demo-controls">
        <label>
          {lessons[choice].title}
          <CaretDown />
          <select
            aria-label="Demo algorithm"
            value={choice}
            onChange={(e) => {
              setChoice(+e.target.value)
              setIndex(1)
              setPlaying(false)
            }}
          >
            {lessons.slice(0, 4).map((l, i) => (
              <option key={l.id} value={i}>
                {l.title}
              </option>
            ))}
          </select>
        </label>
        <button
          title={playing ? 'Pause demo' : 'Play demo'}
          onClick={() => {
            if (index === steps.length - 1) setIndex(0)
            setPlaying(!playing)
          }}
        >
          {playing ? <Pause weight="fill" /> : <Play weight="fill" />}
        </button>
        <button
          title="Next demo step"
          onClick={() => {
            setPlaying(false)
            setIndex((index + 1) % steps.length)
          }}
        >
          <SkipForward weight="fill" />
        </button>
        <button
          title="Reset demo"
          onClick={() => {
            setPlaying(false)
            setIndex(0)
          }}
        >
          <ArrowCounterClockwise />
        </button>
      </div>
    </div>
  )
}

export function TopicArt({ topic }: { topic: Topic }) {
  const points = [
    [18, 52],
    [55, 19],
    [83, 75],
    [125, 35],
  ]
  const tree = [
    [72, 14],
    [39, 48],
    [105, 48],
    [19, 81],
    [58, 81],
    [86, 81],
    [126, 81],
  ]
  return (
    <svg
      className={'topic-art ' + topic}
      viewBox="0 0 144 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      {topic === 'sorting' &&
        [32, 55, 23, 70, 43, 60].map((height, i) => (
          <rect
            key={i}
            x={13 + i * 21}
            y={85 - height}
            width="13"
            height={height}
            rx="3"
            strokeWidth="1.3"
            fill="currentColor"
            fillOpacity={i === 3 ? 1 : 0.16 + i * 0.055}
          />
        ))}
      {topic === 'searching' && (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect
              key={i}
              x={6 + i * 27}
              y="40"
              width="22"
              height="25"
              rx="4"
              strokeOpacity=".65"
              fill="currentColor"
              fillOpacity={i === 2 ? 0.85 : 0.13}
            />
          ))}
          <circle cx="71" cy="50" r="26" strokeWidth="3" />
          <path d="M90 68l16 16" strokeLinecap="round" strokeWidth="6" />
        </>
      )}
      {topic === 'graph' && (
        <>
          <path d="M18 52 L55 19 125 35 83 75 18 52 M55 19L83 75" strokeOpacity=".65" />
          {points.map(([x, y], i) => (
            <circle key={x} cx={x} cy={y} r="10" fill={i === 1 ? 'currentColor' : 'var(--panel)'} />
          ))}
        </>
      )}
      {topic === 'data-structure' &&
        [2, 1, 0].map((i) => (
          <path
            key={i}
            d="M18 29L72 7 126 29 72 51Z"
            transform={'translate(0 ' + i * 20 + ')'}
            fill={i === 0 ? 'currentColor' : 'var(--panel)'}
            fillOpacity={i === 0 ? 0.68 : 1}
          />
        ))}
      {topic === 'backtracking' && (
        <>
          {Array.from({ length: 16 }, (_, i) => (
            <rect
              key={i}
              x={34 + (i % 4) * 20}
              y={12 + Math.floor(i / 4) * 20}
              width="17"
              height="17"
              strokeWidth="1"
              rx="2"
              fill="currentColor"
              fillOpacity={[1, 7, 8, 14].includes(i) ? 0.85 : 0.09}
            />
          ))}
        </>
      )}
      {topic === 'recursion' && (
        <>
          <path d="M19 81L39 48 58 81 M39 48L72 14 105 48 M86 81L105 48 126 81" />
          {tree.map(([x, y], i) => (
            <circle key={x} cx={x} cy={y} r="7" fill={i < 3 ? 'currentColor' : 'var(--panel)'} />
          ))}
        </>
      )}
    </svg>
  )
}
