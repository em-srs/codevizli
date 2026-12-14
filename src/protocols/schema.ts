export type Device = 'client' | 'router' | 'server' | 'switch' | 'phone' | 'camera' | 'device'
type Host = [label: string, address: string, kind: Device]
type NumericField = [label: string, value: number, bytes: 1 | 2 | 4]
type Transfer = [
  from: number, to: number, protocol: string, info: string, size: number,
  sourcePort?: number, destPort?: number, field?: NumericField,
]
type Stage = [title: string, subtitle: string, explanation: string, ...messages: Transfer[]]

// A scripted exchange, with host indices local to this lesson.
export function define(
  title: string, name: string, summary: string, osi: number, transport: string,
  reference: string, hosts: Host[], stages: Stage[],
) {
  return { title, name, summary, osi, transport, reference, hosts, stages }
}
