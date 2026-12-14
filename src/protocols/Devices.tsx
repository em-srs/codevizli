import type { Device } from './schema'

// Shared isometric projection for the illustrated devices and their shadows.
function Rack({ unit = false }: { unit?: boolean }) {
  return <>
    {[2,1,0].slice(0,unit ? 1 : 3).map(i => (
      <g key={i} transform={'translate(0 ' + (i * 29 - 48) + ')'}>
        <path d="M-56 0L0 -32L56 0L0 32Z" fill="var(--top)" />
        <path d="M-56 0L0 32V56L-56 24Z" fill="var(--face)" />
        <path d="M56 0L0 32V56L56 24Z" fill="var(--side)" />
        <g strokeWidth="1.6">
          <path d="M-50 9L-6 34V47L-50 22Z" fill="var(--glass)" />
          <path d="M-46 16L-29 26" stroke="var(--signal)" strokeWidth="4" />
          <path d="M7 35L49 11M7 40L49 16M7 45L49 21" />
        </g>
      </g>
    ))}
    <g transform={'translate(0 ' + (unit ? 10 : -48) + ') scale(1 .57) rotate(45)'} strokeWidth="1.35">
      <rect x="-28" y="-28" width="56" height="56" fill="var(--side)" />
      {Array.from({length: 10},(_,i) => <path key={i} d={'M-28 ' + (i*5-23) + 'h56M' + (i*5-23) + ' -28v56'} />)}
    </g>
  </>
}

function Laptop() {
  return <>
    <path d="M-92 14L-98 -75L8 -136L15 -132L20 -45L-84 19Z" fill="var(--side)" />
    <path d="M-85 18L-91 -71L15 -132L20 -43Z" fill="var(--top)" />
    <path d="M-78 5L-83 -66L8 -118L13 -47Z" fill="var(--glass)" strokeWidth="1.7" />
    <path d="M-82 -58L9 -110M-75 -66L-63 -73" strokeWidth="1.5" />
    <path d="M-85 18L20 -43L99 2L-6 64Z" fill="var(--top)" />
    <path d="M-85 18L-6 64V72L-85 26Z" fill="var(--side)" />
    <path d="M-6 64L99 2V10L-6 72Z" fill="var(--face)" />
    <g transform="matrix(.866 -.5 .866 .5 -69 18)" strokeWidth="1.6">
      <rect width="103" height="47" fill="var(--side)" />
      {Array.from({length: 4}, (_,i) => <path key={i} d={'M0 '+(i+1)*9.4+'h103'} />)}
      {Array.from({length: 11}, (_,i) => <path key={i} d={'M'+(i+1)*8.58+' 0v'+(i>2 && i<8 ? 37.6 : 47)} />)}
      <rect x="32" y="54" width="39" height="21" fill="var(--side)" />
    </g>
  </>
}

function Router({ wired = false }: { wired?: boolean }) {
  return <>
    <path d="M-85 -12L0 -61L85 -12L0 37Z" fill="var(--top)" />
    <path d="M-85 -12L0 37V78L-85 29Z" fill="var(--face)" />
    <path d="M0 37L85 -12V29L0 78Z" fill="var(--side)" />
    <path d="M12 42L74 6V23L12 59Z" fill="var(--glass)" />
    <path d="M18 45L68 16M18 50L68 21" strokeWidth="1.5" />
    <g transform="matrix(1 .575 0 1 -75 5)">
      {Array.from({length: wired ? 5 : 2},(_,i) => <rect key={i} x={i*14} width="10" height="13" fill="var(--glass)" strokeWidth="2" />)}
    </g>
    {!wired && <>
      <path d="M-6 -38L-3 -103H3L6 -38Q0 -33 -6 -38Z" fill="var(--face)" />
      <circle cy="-106" r="6" fill="var(--top)" />
    </>}
    <g transform="matrix(.866 .5 -.866 .5 -27 -29)" strokeWidth="2">
      {[0,1,2,3].map(i => <rect key={i} x={i*15} width="10" height="6" fill={i===0 ? 'var(--signal)' : 'var(--glass)'} />)}
    </g>
  </>
}

export function DeviceArt({ kind, x, y, scale }: { kind: Device; x: number; y: number; scale: number }) {
  return (
    <g transform={'translate('+x+' '+y+') scale('+scale+')'} stroke="var(--diagram)" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M-87 34L-7 -13L132 49L23 111Z" stroke="none" fill="var(--shadow)" />
      {kind === 'client' ? <Laptop /> : kind === 'router' || kind === 'switch' ? <Router wired={kind==='switch'} />
        : kind === 'phone' ? <>
          <path d="M-38 37L-38 -82L26 -119L38 -113V44L-26 81L-38 75Z" fill="var(--side)" />
          <path d="M-26 81V-76L38 -113V44Z" fill="var(--top)" />
          <path d="M-20 56V-63L32 -93V26Z" fill="var(--glass)" />
          <circle cx="6" cy="54" r="5" fill="var(--side)" />
        </> : kind === 'camera' ? <>
          <path d="M-50 44L0 15L50 44L0 73Z" fill="var(--side)" />
          <rect x="-8" y="-10" width="16" height="51" fill="var(--face)" />
          <path d="M-72 -50L12 -99L72 -65L-12 -16Z" fill="var(--top)" />
          <path d="M-72 -50L-12 -16V34L-72 0Z" fill="var(--side)" />
          <path d="M-12 -16L72 -65V-15L-12 34Z" fill="var(--face)" />
          <ellipse cx="-42" cy="-8" rx="19" ry="23" fill="var(--glass)" />
          <circle cx="-42" cy="-8" r="8" fill="var(--signal)" />
        </> : <Rack unit={kind==='device'} />}
    </g>
  )
}
