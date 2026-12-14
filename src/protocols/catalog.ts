import { applications } from './applications.ts'
import { core } from './core.ts'
import { security } from './security.ts'

export const extra = { ...applications, ...core, ...security }
export const layers = ['Physical', 'Data link', 'Network', 'Transport', 'Session', 'Presentation', 'Application']
export const categories = ['All', 'Core', 'Application', 'Security'] as const
export type Category = typeof categories[number]

const basics = [
  {
    key: 'http', title: 'HTTP', name: 'Hypertext Transfer Protocol',
    summary: 'Follow a browser from a typed address to a rendered page. This example uses plain HTTP/1.1, so you can read the request and the reply.',
    layer: 'Application', transport: 'TCP port 80', rfc: 9112,
  },
  {
    key: 'dns', title: 'DNS', name: 'Domain Name System',
    summary: 'Find the address of a website when the resolver has no cached answer. Watch each referral narrow the search.',
    layer: 'Application', transport: 'UDP port 53', rfc: 1035,
  },
  {
    key: 'tcp', title: 'TCP', name: 'Transmission Control Protocol',
    summary: 'Open a reliable byte stream and see how a sender recovers when a segment disappears on the way to the server.',
    layer: 'Transport', transport: 'IP protocol 6', rfc: 9293,
  },
  {
    key: 'https', title: 'HTTPS', name: 'HTTP Secure',
    summary: 'See how a browser authenticates a server and protects a page request with TLS 1.3. This example uses HTTP/1.1 over TCP.',
    layer: 'Application', transport: 'TCP port 443', rfc: 8446,
  },
  {
    key: 'udp', title: 'UDP', name: 'User Datagram Protocol',
    summary: 'Send a series of live position updates. See how an application can handle a missing update and a late arrival.',
    layer: 'Transport', transport: 'IP protocol 17', rfc: 768,
  },
] as const


const order = [
  'http', 'https', 'websocket', 'webrtc', 'sip', 'rtsp', 'rtmp', 'quic', 'tcp', 'udp',
  'ip', 'bgp', 'ipv6', 'dns', 'doh', 'dnssec', 'dhcp', 'icmp', 'igmp', 'ntp', 'ethernet',
  'pppoe', 'wifi', 'wpa3', 'radius', 'portal', 'smtp', 'pop3', 'imap', 'ftp', 'smb', 'ssh',
  'tls', 'proxy', 'socks', 'reverse', 'wireguard', 'ipsec', 'modbus',
] as const
export type Key = typeof order[number]
export const protocols = order.map(key => {
  const basic = basics.find(item => item.key === key)
  const data = basic
    ? { ...basic, osi: basic.layer === 'Application' ? 7 : 4, reference: 'RFC ' + basic.rfc }
    : extra[key as keyof typeof extra]
  const { title, name, summary, transport, reference, osi } = data
  const category: Category = key in core || key === 'tcp' || key === 'udp' ? 'Core'
    : ['https','doh','dnssec','wpa3','radius','ssh','tls','wireguard','ipsec'].includes(key) ? 'Security'
    : 'Application'
  return { key, title, name, summary, transport, reference, osi, layer: layers[osi-1], category }
})

export type Protocol = (typeof protocols)[number]
export const progressItem = (lesson: Protocol) => ({ id: 'protocol:' + lesson.key, title: lesson.title })
export const protocolUrl = (lesson: Protocol) => '/protocols?lesson=' + lesson.key
