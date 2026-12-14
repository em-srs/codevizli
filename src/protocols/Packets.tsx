import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { Modal } from '../learning'
import { actors, addressFor, fieldsFor } from './lessons'
import type { Packet, Timeline } from './lessons'
import { tone } from './Network'

export function PacketLog({ trace, packets, step, inspect }: {
  trace: Timeline; packets: Packet[]; step: number; inspect: (index: number) => void
}) {
  const scroller = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = scroller.current!
    el.scrollTop = step ? el.scrollHeight : 0
    const observer = new ResizeObserver(()=>{ if (step) el.scrollTop = el.scrollHeight })
    observer.observe(el)
    return () => observer.disconnect()
  }, [step])
  return (
    <section className="net-log surface">
      <div className="flow-top">
        <h2>Packet timeline</h2>
        <div className="net-legend">
          {trace.packets.some(p=>p.protocol==='TCP') && <span data-tone="tcp">TCP</span>}
          <span data-tone="request">Outbound</span><span data-tone="reply">Return</span>
          {trace.packets.some(p=>p.lost) && <span data-tone="loss">Lost</span>}
        </div>
        <span>Select a packet to inspect</span>
      </div>
      <div className="log-scroll" ref={scroller}>
        <table aria-label="Simulated packets">
          <thead><tr>
            <th>#</th><th>Time</th><th>Source</th><th>Destination</th><th>Protocol</th><th>Message</th><th>Size</th>
          </tr></thead>
          <tbody>
            {packets.map((p, i) => (
              <tr key={p.step} aria-current={p.step === step} data-tone={tone(p,trace)} onClick={() => inspect(i)}>
                <td><b>{i+1}</b></td><td>{(p.time/1000).toFixed(3)}s</td>
                <td title={actors[p.from].label}>{addressFor(p,p.from)}</td><td title={actors[p.to].label}>{addressFor(p,p.to)}</td>
                <td>{p.protocol}</td>
                <td><button aria-label={'Inspect packet ' + (i+1) + ' ' + p.summary}>
                  {p.source != null && p.dest != null && p.protocol==='TCP' && <span>{p.source} → {p.dest} </span>}
                  {p.summary}{p.lost && <em>Lost</em>}
                </button></td>
                <td>{p.size} B</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!packets.length && <p className="p-3">No packets on the wire yet.</p>}
      </div>
    </section>
  )
}

function Excerpts({ packet }: { packet: Packet }) {
  const [selected, setSelected] = useState(0)
  const fields = fieldsFor(packet)
  if (!fields.length) return <p>Only the endpoints and message summary are available for this example.</p>
  return (
    <>
      <p className="mb-4">Select a field to highlight its example bytes in hexadecimal.</p>
      <div className="net-fields">
        {fields.map(({ label, value }, i) => (
          <button key={label} aria-pressed={selected === i} onClick={() => setSelected(i)}>
            <span>{label}</span><code>{value}</code>
          </button>
        ))}
      </div>
      <div className="net-bytes" aria-label="Selected field excerpts">
        {fields.map(({ label, bytes }, i) => (
          <button key={label} aria-label={label + ' bytes'} title={label}
            aria-pressed={selected === i} onClick={() => setSelected(i)}>
            {bytes.map(b => b.toString(16).padStart(2, '0')).join(' ')}
          </button>
        ))}
      </div>
      <p className="text-xs">Selected example fields and endpoint addresses. Timings and sizes are illustrative.</p>
    </>
  )
}

export function Inspector({ packets, index, move, close }: {
  packets: Packet[]; index: number; move: (index: number) => void; close: () => void
}) {
  const packet = packets[index]
  return (
    <Modal title={'Packet ' + (index+1) + ' of ' + packets.length} close={close}>
      <div className="net-inspect">
        <div className="flex gap-1 items-center">
          <h3 className="mr-auto">{packet.protocol} · {packet.summary}{packet.lost && ' (lost)'}</h3>
          <button className="icon" aria-label="Previous packet" disabled={!index} onClick={() => move(index - 1)}><ArrowLeft /></button>
          <button className="icon" aria-label="Next packet" disabled={index === packets.length-1} onClick={() => move(index+1)}><ArrowRight /></button>
        </div>
        <p className="mb-3">{actors[packet.from].label} → {actors[packet.to].label} · {packet.time} ms · {packet.size} B</p>
        <Excerpts key={packet.step} packet={packet} />
      </div>
    </Modal>
  )
}
