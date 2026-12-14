import {
  ArrowCounterClockwise,
  CaretDown,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Gauge,
} from '@phosphor-icons/react'
const speeds = [0.25, 0.5, 1, 1.5, 2, 4]
type Props = {
  hasOverview?: boolean
  unit?: string
  count: number
  index: number
  playing: boolean
  speed: number
  setSpeed: (speed: number) => void
  seek: (value: number) => void
  play: () => void
}
export default function Player({
  hasOverview = false,
  unit = 'Step',
  count,
  index,
  playing,
  speed,
  setSpeed,
  seek,
  play,
}: Props) {
  const last = count - 1
  return (
    <section className="surface playback" aria-label="Playback controls">
      <div className="transport flex items-center gap-2">
        <button
          className="icon"
          title="Restart"
          aria-label="Restart"
          disabled={!count}
          onClick={() => seek(0)}
        >
          <ArrowCounterClockwise />
        </button>
        <button
          className="icon"
          title="Previous step"
          aria-label="Previous step"
          disabled={index === 0}
          onClick={() => seek(index - 1)}
        >
          <SkipBack weight="fill" />
        </button>
        <button
          className="play"
          title={playing ? 'Pause' : 'Play'}
          aria-label={playing ? 'Pause' : 'Play'}
          disabled={last < 1}
          onClick={play}
        >
          {playing ? <Pause weight="fill" /> : <Play weight="fill" />}
        </button>
        <button
          className="icon"
          title="Next step"
          aria-label="Next step"
          disabled={index >= last}
          onClick={() => seek(index + 1)}
        >
          <SkipForward weight="fill" />
        </button>
      </div>
      <div className="progress flex items-center gap-5">
        <span>
          {hasOverview && index === 0 ? 'Overview' : (
            <>{unit} <strong>{hasOverview ? index : count ? index + 1 : 0}</strong> / {hasOverview ? last : count}</>
          )}
        </span>
        <input
          type="range"
          aria-label={unit}
          min={0}
          max={Math.max(0, last)}
          value={index}
          disabled={last < 1}
          style={{
            background:
              'linear-gradient(to right, var(--accent) ' +
              (last > 0 ? (index / last) * 100 : 0) +
              '%, var(--track) 0)',
          }}
          onChange={(e) => seek(+e.target.value)}
        />
      </div>
      <label className="speed">
        <Gauge size={19} />
        {speed}×<CaretDown size={13} />
        <select aria-label="Playback speed" value={speed} onChange={(e) => setSpeed(+e.target.value)}>
          {speeds.map((rate) => (
            <option key={rate} value={rate}>
              {rate}×
            </option>
          ))}
        </select>
      </label>
    </section>
  )
}
