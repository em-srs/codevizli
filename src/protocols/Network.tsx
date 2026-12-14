import { useLayoutEffect, useRef } from 'react'
import type { RefObject } from 'react'
import { actors } from './lessons'
import type { Actor, Packet, Timeline } from './lessons'
import { DeviceArt } from './Devices'

type Clock = { fraction: number; draw?: (fraction: number) => void }
type Point = [number, number]
type Node = { id: string; at: Point; label: 'left' | 'right' | 'below'; scale: number }
const hub = 'gateway'
const gateway = { label: 'Router', ip: '192.0.2.1', kind: 'router' } as const
const bridge = { label: 'Switch', ip: 'LAN', kind: 'switch' } as const
const host = (id: string) => id === hub ? gateway : id === 'bridge' ? bridge : actors[id]
const kind = (id: string) => host(id).kind ?? (id === 'client' ? 'client' : 'server')

function layout(trace: Timeline): Node[] {
  const ids = trace.participants
  const node = (id: string, x: number, y: number, label: Node['label'], scale = .88): Node =>
    ({ id, at: [x,y], label, scale })
  if (trace.key === 'ethernet') {
    return [node(ids[0],168,340,'below'), node('bridge',464,216,'below'),
      node(ids[1],752,81,'below',.68), node(ids[2],802,347,'below',.76)]
  }
  if (ids.length === 2 && !ids.some(id => ['router','switch'].includes(kind(id)))) {
    return [node(ids[0],327,411,'left',1), node(hub,683,258,'below',1), node(ids[1],514,95,'left',.96)]
  }
  if (ids.length === 2) return [node(ids[0],270,347,'below',1),node(ids[1],724,152,'below',1)]
  if (trace.key === 'http' || trace.key === 'https') {
    return [node('client',175,347,'below'), node(hub,491,229,'below'),
      node('resolver',706,87,'right',.78),node('server',819,344,'below')]
  }
  if (ids.length === 3) return [node(ids[0],178,343,'below'),node(ids[1],488,223,'below'),node(ids[2],786,136,'below')]
  if (ids.length === 4) return [node(ids[0],146,301,'below',.75),node(ids[1],405,132,'below',.73),
    node(ids[2],624,355,'below',.76),node(ids[3],871,180,'below',.74)]
  return [node(ids[0],145,315,'below',.78),node(ids[1],435,234,'below',.86),
    ...ids.slice(2).map((id,i) => node(id,702,87 + i*176,'right',.7))]
}

function routes(nodes: Node[], packet: Packet) {
  const byId = (id: string) => nodes.find(n => n.id === id)!
  const a = byId(packet.from), b = byId(packet.to)
  const middle = byId(hub) ?? byId('bridge')
  const via = middle && (middle.id==='bridge' || nodes.length===3 || packet.from==='client' || packet.to==='client')
  const path = via ? [a,middle,b] : [a,b]
  return path.slice(1).map((end,i) => {
    const start = path[i]
    const [x,y] = start.at
    const dx = end.at[0]-x, dy = end.at[1]-y
    const length = Math.hypot(dx,dy)
    const point = (distance: number, side: number) => [
      x + (dx*distance-dy*side)/length, y + (dy*distance+dx*side)/length,
    ].join(' ')
    const gap = (n: Node) => Math.min(length*.34, n.scale*(kind(n.id)==='server'?79:104))
    return {
      id: start.id+'>'+end.id,
      d: 'M'+point(gap(start),8)+'L'+point(length-gap(end),8),
      other: 'M'+point(length-gap(end),-8)+'L'+point(gap(start),-8),
    }
  })
}

export function tone(p: Packet, trace: Timeline) {
  if (p.lost) return 'loss'
  if (p.protocol === 'TCP') return 'tcp'
  return trace.participants.indexOf(p.from) < trace.participants.indexOf(p.to) ? 'request' : 'reply'
}

function Flight({ path, active, clock }: { path: string; active: Packet; clock: RefObject<Clock> }) {
  const route = useRef<SVGPathElement>(null)
  const dot = useRef<SVGGElement>(null)
  const label = useRef<SVGGElement>(null)
  const short = active.summary.length > 22 ? active.summary.slice(0,21) + '…' : active.summary
  const width = Math.max(116, short.length*9.3+24,active.protocol.length*10+22)
  useLayoutEffect(() => {
    const line = route.current!
    const length = line.getTotalLength()
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const timer = clock.current
    timer.draw = fraction => {
      const progress = reduced.matches ? .68 : Math.min(1,fraction/.88)
      const p = line.getPointAtLength((active.lost ? .65 : 1)*progress*length)
      const left = Math.max(width/2+6,Math.min(994-width/2,p.x))
      dot.current!.setAttribute('transform','translate('+p.x+' '+p.y+')')
      label.current!.setAttribute('transform','translate('+left+' '+(p.y<107 ? p.y+23 : p.y-88)+')')
    }
    timer.draw(timer.fraction)
    return () => { timer.draw = undefined }
  },[path,active,clock,width])
  return (
    <g>
      <path ref={route} d={path} fill="none" stroke="none" />
      <g ref={dot}>
        <circle r="19" fill="currentColor" opacity=".22" />
        <circle r="11" stroke="var(--panel)" strokeWidth="3" fill="currentColor" />
        {active.lost && <path d="M-5 -5L5 5M-5 5L5 -5" fill="none" stroke="white" strokeWidth="3" />}
      </g>
      <g ref={label} textAnchor="middle">
        <rect x={-width/2} width={width} height="64" rx="9" fill="var(--panel)" stroke="currentColor" strokeWidth="2" />
        <rect x={-width/2} width={width} height="31" rx="7" fill="currentColor" />
        <text y="22" fontWeight="700" fill="var(--tag-text)" fontSize="18">{active.lost ? 'LOST' : active.protocol}</text>
        <text y="53" fill="var(--text)" fontSize="15">{short}</text>
      </g>
    </g>
  )
}

export function Network({ trace, active, clock }: {
  trace: Timeline; active?: Packet; clock: RefObject<Clock>
}) {
  const nodes = layout(trace)
  const links = new Map<string,string>()
  for (const p of trace.packets) {
    for (const segment of routes(nodes,p)) {
      if (!links.has(segment.id)) {
        links.set(segment.id,segment.d)
        links.set(segment.id.split('>').reverse().join('>'),segment.other)
      }
    }
  }
  const flight = active ? routes(nodes,active) : []
  return (
    <svg className="net-map" role="img" aria-label={'Network diagram with '+nodes.map(n=>host(n.id).label).join(', ')} viewBox="0 0 1000 540">
      <defs>
        {['idle','tcp','request','reply','loss'].map(color => (
          <marker key={color} id={'tip-'+color} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0L10 5L0 10Z" fill={'var(--'+color+')'} />
          </marker>
        ))}
      </defs>
      {Array.from(links,([id,d]) => {
        const color = active && flight.some(s=>s.id===id) ? tone(active,trace) : 'idle'
        return <path key={id} d={d} fill="none" stroke={'var(--'+color+')'} strokeDasharray="9 8" strokeWidth="3.1" markerEnd={'url(#tip-'+color+')'} />
      })}
      {nodes.map(({id,at:[x,y],label,scale})=>{
        const offset = label==='below' ? 0 : label==='left' ? -(kind(id)==='client'?110:75) : 60
        const textY = label==='below' ? y+scale*80+25 : y+8
        return (
          <g key={id} data-device={kind(id)}>
            <DeviceArt kind={kind(id)} x={x} y={y} scale={scale} />
            <g textAnchor={label==='below'?'middle':label==='left'?'end':'start'} fill="var(--text)" fontSize="23">
              <text x={x+offset} y={textY} fontWeight="600">{host(id).label}</text>
              <text x={x+offset} y={textY+25} fontSize="19" fontFamily="var(--mono)" fill="var(--muted)">{id===hub && trace.key==='smb' ? '192.168.1.1' : host(id).ip}</text>
            </g>
          </g>
        )
      })}
      {active && <g data-tone={tone(active,trace)}><Flight active={active} clock={clock} path={flight.map(s=>s.d).join(' ')} /></g>}
    </svg>
  )
}

export function Sequence({ trace, packets, step, inspect }: {
  trace: Timeline; packets: Packet[]; step: number; inspect: (index: number) => void
}) {
  const viewport = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = viewport.current!
    el.scrollTop = step ? el.scrollHeight : 0
    const arrow = el.querySelector<HTMLElement>('[aria-current="true"] span')
    if (arrow) el.scrollLeft = arrow.offsetLeft + (arrow.offsetWidth - el.clientWidth) / 2
    else if (!step) el.scrollLeft = 0
  }, [step])
  const x = (id: Actor) => (trace.participants.indexOf(id) + 0.5) * 100 / trace.participants.length
  return (
    <div className="net-sequence" ref={viewport}>
      <div style={{ minWidth: trace.participants.length * 175 }}>
        <div className="net-participants">
          {trace.participants.map(id => <b key={id}>{actors[id].label}</b>)}
        </div>
        {packets.map((p, i) => {
          const a = x(p.from), b = x(p.to)
          return (
            <button key={p.step} onClick={() => inspect(i)} aria-label={'Inspect ' + p.summary}
              className="net-arrow" title={p.summary} data-tone={tone(p,trace)} aria-current={p.step === step} data-lost={p.lost}>
              {trace.participants.map(id => <i key={id} style={{ left: x(id) + '%' }} />)}
              <span style={{ left: Math.min(a,b) + '%', width: Math.abs(a-b) + '%' }} className={a > b ? 'reverse' : ''}>
                <strong>{p.lost ? 'Lost · ' : ''}{p.summary}</strong>
              </span>
            </button>
          )
        })}
        {!packets.length && <p className="text-center py-10">Waiting for the first packet</p>}
      </div>
    </div>
  )
}
