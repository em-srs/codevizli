import test from 'node:test'
import assert from 'node:assert/strict'
import { categories, protocols, progressItem, protocolUrl } from '../src/protocols/catalog.ts'
import { actors, addressFor, fieldsFor, scenarios, timeline, visiblePackets } from '../src/protocols/lessons.ts'

test('the explorer lists all 39 lessons in order with the expected group counts', () => {
  assert.equal(protocols.map(item => item.key).join(' '),
    'http https websocket webrtc sip rtsp rtmp quic tcp udp ip bgp ipv6 dns doh dnssec dhcp icmp igmp ntp ethernet pppoe wifi wpa3 radius portal smtp pop3 imap ftp smb ssh tls proxy socks reverse wireguard ipsec modbus')
  assert.deepEqual(categories.map(category =>
    protocols.filter(item => category === 'All' || item.category === category).length), [39, 11, 19, 9])
  for (const p of protocols) {
    assert.ok(p.name && p.title && p.summary && p.layer && p.transport && p.reference, p.key)
    assert.ok(p.osi >= 1 && p.osi <= 7)
  }
})

test('each protocol has a unique link, progress ID and complete timeline', () => {
  assert.equal(new Set(protocols.map(protocolUrl)).size, protocols.length)
  assert.equal(new Set(protocols.map(p => progressItem(p).id)).size, protocols.length)
  assert.deepEqual(Object.keys(scenarios).sort(), protocols.map(p => p.key).sort())
  for (const { key } of protocols) {
    const trace = timeline(key)
    const { events, stages, packets } = trace
    assert.ok(packets.length && stages.length, key)
    assert.ok(trace.participants.length >= 2 && trace.participants.length <= 5, key)
    assert.ok(events.every(e => e.title && e.stage && e.note), key)
    assert.equal(stages[0].step, 1)
    assert.equal(new Set(stages.map(s => s.stage)).size, stages.length)
    assert.equal(visiblePackets(trace, 0).length, packets.length)
    assert.deepEqual(visiblePackets(trace, events.length), packets)
    for (const { stage, step } of stages) assert.equal(events[step-1].stage, stage)
    for (const [i, packet] of packets.entries()) {
      assert.equal(packet.number, i + 1)
      assert.ok(packet.size > 0 && packet.summary && packet.protocol, key)
      assert.ok(fieldsFor(packet).length > 0, key)
      assert.ok(actors[packet.from] && actors[packet.to])
      assert.notEqual(packet.from, packet.to)
      assert.ok(packet.time >= (packets[i-1]?.time ?? 0))
      assert.ok(packet.step > (packets[i-1]?.step ?? 0))
      for (const field of fieldsFor(packet)) {
        assert.ok(field.bytes.length)
        assert.ok(field.bytes.every(n => Number.isInteger(n) && n >= 0 && n < 256))
      }
    }
    for (let step = events.length; step > 0; step--) {
      const visible = visiblePackets(trace, step)
      assert.deepEqual(visible, visiblePackets(timeline(key), step))
      assert.equal(visible.length, events.slice(0, step).filter(e => e.message).length)
    }
  }
})

test('SMB opens a share, transfers data and closes the handle in eight stages', () => {
  const { packets, stages } = timeline('smb')
  assert.equal(stages.length, 8)
  assert.equal(packets.length, 17)
  assert.deepEqual(packets.slice(0,3).map(p=>p.protocol), ['TCP','TCP','TCP'])
  assert.match(packets[4].summary, /3\.1\.1/)
  const read = packets.find(p => p.summary.startsWith('READ'))
  assert.deepEqual(read.fields[0].bytes, [8,0])
  assert.match(packets.at(-1).summary, /CLOSE/i)
})

test('field excerpts use the address family and encapsulation of each exchange', () => {
  const first = key => timeline(key).packets[0]
  assert.equal(fieldsFor(first('ipv6'))[0].bytes.length, 16)
  assert.equal(fieldsFor(first('ethernet'))[0].bytes.length, 6)
  assert.equal(fieldsFor(first('radius'))[0].bytes.length, 6)
  const inner = timeline('wireguard').packets.find(p => p.protocol === 'IPv4')
  assert.equal(addressFor(inner, inner.from), '10.0.0.8')
  assert.equal(addressFor(inner, inner.to), '10.0.0.20')
})

test('HTTP includes local steps and packet fields agree with displayed values', () => {
  const trace = timeline('http')
  assert.deepEqual(trace.events.map((_, i) => visiblePackets(trace, i+1).length), [0,1,2,3,4,5,6,7,7])
  const fields = fieldsFor(trace.packets[5])
  assert.deepEqual(fields[1].bytes, [203,0,113,24])
  assert.deepEqual(fields[3].bytes, [0,80])
  assert.equal(Buffer.from(fields[4].bytes).toString(), 'GET / HTTP/1.1')
})

test('DNS replies pair with their questions and TLS hides HTTP fields', () => {
  const { packets } = timeline('dns')
  assert.equal(packets.length, 8)
  for (const q of packets.filter(p => p.dest === 53)) {
    assert.ok(packets.some(r => r.from === q.to && r.to === q.from &&
      r.dest === q.source && r.fields[0].value === q.fields[0].value && r.step > q.step))
  }
  const encrypted = timeline('https').packets.slice(5)
  assert.ok(encrypted.length > 0)
  assert.ok(encrypted.every(p => p.protocol === 'TLS' && p.fields.every(f => f.label === 'Outer record type')))
})

test('TCP retransmits the lost bytes and UDP has a late update without retransmission', () => {
  const tcp = timeline('tcp').packets
  assert.ok(tcp[3].lost)
  assert.deepEqual(tcp[3].fields, tcp[4].fields)
  assert.ok(!tcp[4].lost)
  const arrivals = timeline('udp').packets.filter(p => !p.lost)
  assert.deepEqual(arrivals.map(p => p.fields[0].value), ['1','4','3','5'])
})
