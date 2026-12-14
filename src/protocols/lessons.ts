import { extra } from './catalog.ts'
import type { Key } from './catalog.ts'
import type { Device } from './schema'

export type Actor = string
export const actors: Record<Actor, { label: string; ip: string; kind?: Device }> = {
  client: { label: 'Client', ip: '192.0.2.8' },
  resolver: { label: 'DNS resolver', ip: '192.0.2.53' },
  server: { label: 'Web server', ip: '203.0.113.24' },
  root: { label: 'Root', ip: '198.51.100.1' },
  tld: { label: '.org server', ip: '198.51.100.2' },
  authority: { label: 'Authority', ip: '198.51.100.3' },
  peer: { label: 'Server', ip: '203.0.113.42' },
}
type Field = { label: string; value: string; bytes: number[] }
type Message = {
  from: Actor
  to: Actor
  source?: number
  dest?: number
  size?: number
  protocol: string
  summary: string
  time: number
  fields: Field[]
  lost?: boolean
}
type LessonEvent = { subtitle?: string; stage: string; title: string; note: string; message?: Message }

const event = (stage: string, title: string, note: string, message?: Message): LessonEvent =>
  ({ stage, title, note, message })

// Selected field excerpts, in network byte order. These are teaching examples.
const word = (label: string, value: number): Field =>
  ({ label, value: String(value), bytes: [value >> 8, value & 255] })
const text = (label: string, value: string): Field =>
  ({ label, value, bytes: Array.from(new TextEncoder().encode(value)) })

// The device forwarding a message need not be the endpoint in the inner header.
export function addressFor(packet: Message, actor: Actor) {
  if (packet.protocol === 'EAPOL' && actor === 'radius:1') return '02:00:00:00:00:01'
  if (packet.protocol === 'IPv4' && actor === 'wireguard:1') return '10.0.0.8'
  if (packet.protocol === 'IPv4' && actor === 'ipsec:1') return '10.1.0.8'
  return actors[actor].ip
}

function endpoint(label: string, value: string): Field[] {
  if (/^\d+\.\d+\.\d+\.\d+$/.test(value)) {
    return [{ label: label + ' IP', value, bytes: value.split('.').map(Number) }]
  }
  const hex = (part: string) => parseInt(part, 16)
  if (/^([\da-f]{2}:){5}[\da-f]{2}$/i.test(value)) {
    return [{ label: label + ' MAC', value, bytes: value.split(':').map(hex) }]
  }
  if (/^[\da-f:]+$/i.test(value) && value.includes(':')) {
    const [left, right] = value.split('::').map(side => side ? side.split(':') : [])
    const parts = right ? [...left, ...Array(8-left.length-right.length).fill('0'), ...right] : left
    return [{ label: label + ' IPv6', value, bytes: parts.flatMap(part => word('', hex(part)).bytes) }]
  }
  return []
}

export function fieldsFor(packet: Message): Field[] {
  return [
    ...endpoint('Source', addressFor(packet,packet.from)), ...endpoint('Destination', addressFor(packet,packet.to)),
    ...(packet.source == null ? [] : [word('Source port', packet.source)]),
    ...(packet.dest == null ? [] : [word('Destination port', packet.dest)]),
    ...packet.fields,
  ]
}

function dns(time: number, from: Actor, to: Actor, summary: string, id: number, reply = false): Message {
  const port = 51000 + id
  return {
    time, from, to, summary, protocol: 'DNS', source: reply ? 53 : port, dest: reply ? port : 53,
    fields: [word('Query ID', id), word('Question type (A)', 1)],
  }
}

const lookup = [
  event('Name lookup', 'Ask the resolver', 'The browser needs an IPv4 address for example.org. It sends an A query to the local resolver.', dns(0, 'client', 'resolver', 'A example.org', 101)),
  event('Name lookup', 'Use a cached answer', 'The resolver already knows the answer. It returns the address the browser will connect to.', dns(8, 'resolver', 'client', actors.server.ip, 101, true)),
]

function transfer(time: number, target: 'server' | 'peer', port: number, reply: boolean,
  protocol: Message['protocol'], summary: string, ...fields: Field[]): Message {
  return {
    time, protocol, summary, fields, from: reply ? target : 'client', to: reply ? 'client' : target,
    source: reply ? port : 52010, dest: reply ? 52010 : port,
  }
}

function handshake(port: number, target: 'server' | 'peer' = 'server') {
  const send = (time: number, reply: boolean, flags: string, bits: number) =>
    transfer(time, target, port, reply, 'TCP', flags, { label: 'TCP flags', value: flags, bytes: [bits] })
  return [
    event('TCP handshake', 'Request a connection', 'The client sends SYN to port ' + port + '. It picks a starting sequence number for its side of the connection.', send(12, false, 'SYN', 2)),
    event('TCP handshake', 'Agree on both starting points', 'The server acknowledges the client’s SYN and sends its own starting sequence number.', send(30, true, 'SYN + ACK', 18)),
    event('TCP handshake', 'Confirm the connection', 'The client acknowledges the server’s SYN. Both ends can now track the bytes they send and receive.', send(48, false, 'ACK', 16)),
  ]
}

const http = [
  event('Prepare', 'Open a page', 'The browser reads http://example.org/ and separates the host name from the path. No packets have left the device yet.'),
  ...lookup,
  ...handshake(80),
  event('HTTP exchange', 'Request the page', 'The browser asks for the root path. The Host header tells the server which website should handle the request.',
    transfer(49, 'server', 80, false, 'HTTP', 'GET /', text('Request line', 'GET / HTTP/1.1'), text('Host', 'example.org'))),
  event('HTTP exchange', 'Receive the HTML', 'The server returns a success status and an HTML document. This row groups the response into one message.',
    transfer(71, 'server', 80, true, 'HTTP', '200 OK', text('Status line', 'HTTP/1.1 200 OK'), text('Content type', 'text/html'))),
  event('Render', 'Display the page', 'The browser parses the HTML and paints the page. Extra requests for images and styles are omitted here.'),
]

const resolution = [
  event('Client query', 'Look up example.org', 'The client asks its resolver for an IPv4 address. This time the resolver has no cached records for the name.', lookup[0].message),
  event('Root referral', 'Start at the root', 'The resolver knows where to find a root server. It asks for the address of example.org.', dns(3, 'resolver', 'root', 'A example.org', 102)),
  event('Root referral', 'Find the .org servers', 'The root server delegates .org to a set of name servers. This referral tells the resolver where to ask next.', dns(15, 'root', 'resolver', '.org referral', 102, true)),
  event('Domain referral', 'Ask a .org server', 'The resolver asks a top-level domain server which records it has for example.org.', dns(16, 'resolver', 'tld', 'A example.org', 103)),
  event('Domain referral', 'Find the authority', 'The .org server names the authoritative servers for example.org. A referral is still an intermediate answer.', dns(27, 'tld', 'resolver', 'NS referral', 103, true)),
  event('Authoritative answer', 'Query the zone', 'The resolver now reaches a server responsible for the domain’s records.', dns(28, 'resolver', 'authority', 'A example.org', 104)),
  event('Authoritative answer', 'Read the A record', 'The authority returns an IPv4 address. The resolver may cache this result until its time to live expires.', dns(43, 'authority', 'resolver', actors.server.ip, 104, true)),
  event('Client reply', 'Return the address', 'The resolver replies with the original query ID. The client can now use the example address to open a connection.', dns(45, 'resolver', 'client', actors.server.ip, 101, true)),
]

const data = (time: number) => transfer(time, 'peer', 8080, false, 'TCP', 'Seq 1 · 5 bytes', text('Payload', 'Hello'))
const tcp = [
  ...handshake(8080, 'peer'),
  event('Packet loss', 'Lose the first segment', 'The client sends five bytes, numbered 1 through 5 relative to the handshake. This segment is lost before it arrives.', { ...data(50), lost: true }),
  event('Packet loss', 'Wait for an acknowledgment', 'No acknowledgment arrives before the retransmission timer expires. The client still has a copy of the data.'),
  event('Recovery', 'Retransmit the same bytes', 'The client sends the five bytes again using the same sequence number. The server receives them this time.', data(1050)),
  event('Recovery', 'Advance the acknowledgment', 'ACK 6 means the receiver expects byte 6 next. The sender can release the acknowledged bytes.', transfer(1070, 'peer', 8080, true, 'TCP', 'ACK 6', { label: 'TCP flags', value: 'ACK', bytes: [16] })),
  event('Delivery', 'Read the stream', 'The application reads Hello once. TCP provides ordered bytes even though the network dropped a segment.'),
]

function tls(time: number, reply: boolean, label: string, type = 23) {
  return transfer(time, 'server', 443, reply, 'TLS', label,
    { label: 'Outer record type', value: type === 22 ? 'Handshake' : 'Application data', bytes: [type] })
}
const https = [
  ...lookup,
  ...handshake(443),
  event('TLS handshake', 'Offer TLS settings', 'The browser offers compatible algorithms and a key share. In this example the server name is visible in the ClientHello.', tls(50, false, 'ClientHello', 22)),
  event('TLS handshake', 'Agree on keys', 'The server chooses parameters and returns its key share. Both peers can derive keys for the rest of the handshake.', tls(68, true, 'ServerHello', 22)),
  event('TLS handshake', 'Authenticate the server', 'The server sends its certificate, a signature and Finished in encrypted records. The browser checks the certificate chain, host name and proof of key ownership.', tls(69, true, 'Certificate + Finished')),
  event('TLS handshake', 'Confirm the handshake', 'The browser sends its encrypted Finished message. Both sides have verified the handshake transcript.', tls(89, false, 'Finished')),
  event('Protected HTTP', 'Send the request', 'The browser encrypts the HTTP request. An observer can see the endpoints and record type, but the request path is protected.', tls(90, false, 'Encrypted request')),
  event('Protected HTTP', 'Read the response', 'The browser verifies and decrypts the reply before rendering the page. The inspector shows only selected outer fields.', tls(112, true, 'Encrypted reply')),
]

function update(time: number, id: number, lost = false): Message {
  return { ...transfer(time, 'peer', 9000, false, 'UDP', 'Update ' + id, word('Update ID', id), word('Position', id * 8)), lost }
}
const udp = [
  event('Send updates', 'Send without a handshake', 'A client publishes its current position in one datagram. The application adds an update ID to track freshness.', update(0, 1)),
  event('Send updates', 'Miss an update', 'Update 2 is dropped. UDP provides no automatic acknowledgment or retransmission.', update(20, 2, true)),
  event('Out of order', 'Delay update 3', 'Update 3 leaves the client but encounters a delay. The next datagram can arrive first.'),
  event('Out of order', 'Receive update 4 first', 'At the receiver, update 4 arrives before update 3. The app applies the latest position without waiting for the missing data.', update(72, 4)),
  event('Out of order', 'Discard the stale update', 'Update 3 finally arrives. Its smaller application ID tells the receiver to ignore it and keep position 32.', update(91, 3)),
  event('Continue', 'Keep the stream current', 'Update 5 replaces the previous position. The app chose freshness over recovering every intermediate value.', update(103, 5)),
]

function expand(key: keyof typeof extra): LessonEvent[] {
  const lesson = extra[key]
  const id = (i: number) => key + ':' + i
  lesson.hosts.forEach(([label, ip, kind], i) => { actors[id(i)] = { label, ip, kind } })
  const events: LessonEvent[] = []
  let time = 0
  for (const [stage, subtitle, note, ...messages] of lesson.stages) {
    const base = { stage, title: subtitle, subtitle, note }
    if (!messages.length) events.push(base)
    for (const [a, b, protocol, summary, size, source, dest, field] of messages) {
      const fields: Field[] = []
      if (field) {
        const [label, n, width] = field
        const bytes = Array.from({ length: width }, (_, i) => (n >>> (8 * (width-i-1))) & 255)
        if (protocol === 'SMB2') bytes.reverse()
        fields.push({ label, value: String(n), bytes })
      }
      events.push({ ...base, message: { from: id(a), to: id(b), source, dest, protocol, summary, size, time, fields } })
      time += a === 0 ? 9 : 3
    }
  }
  return events
}

const expanded = Object.fromEntries((Object.keys(extra) as (keyof typeof extra)[]).map(key => [key, expand(key)]))
export const scenarios: Record<Key, LessonEvent[]> = {
  ...expanded, http, dns: resolution, tcp, https, udp,
} as Record<Key, LessonEvent[]>

// Illustrative frame sizes for the original five scripts in packet order.
const sizes: Partial<Record<Key, number[]>> = {
  http: [71, 87, 66, 66, 60, 186, 1218],
  https: [71, 87, 66, 66, 60, 576, 176, 1380, 112, 204, 1362],
  dns: [71, 82, 530, 82, 285, 82, 98, 87],
  tcp: [66, 66, 60, 60, 60, 60],
  udp: [60, 60, 60, 60, 60],
}

// Index zero is an overview. Local work changes the explanation without adding a row.
export function timeline(key: Key) {
  const events = scenarios[key]
  const packets = events.flatMap(({ message }, i) => message ? [{ ...message, step: i + 1 }] : [])
    .map((p, i) => ({ ...p, size: p.size ?? sizes[key]![i], number: i + 1 }))
  const stages = events.flatMap(({ stage }, i) => events[i - 1]?.stage === stage ? [] : [{ stage, step: i + 1 }])
  const participants = [...new Set(packets.flatMap(p => [p.from, p.to]))]
  if (key in extra) participants.sort()
  return { key, events, packets, stages, participants }
}

export type Timeline = ReturnType<typeof timeline>
export type Packet = Timeline['packets'][number]
export function visiblePackets(trace: Timeline, step: number) {
  return step === 0 ? trace.packets : trace.packets.filter(packet => packet.step <= step)
}
