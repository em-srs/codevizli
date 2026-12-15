import { useState } from 'react'
import type { Lesson, Frame } from './lessons'
export default function Relations({lesson,frame}:{lesson:Lesson;frame:Frame}) {
const [picked,setPicked]=useState('')
const nodes=lesson.classes, links=lesson.links??[]
const hierarchy = links.filter(l=>/extends|base|implements/.test(l.label))
const depth = (name:string, seen:string[]=[]):number => {
 if(seen.includes(name)) return 0
 const parents=hierarchy.filter(l=>l.from===name)
 return parents.length?1+Math.max(...parents.map(l=>depth(l.to,[...seen,name]))):0
}
const ranks=nodes.map(n=>hierarchy.length?depth(n):0)
if(!hierarchy.length && nodes.length>1) nodes.forEach((_,i)=>{ranks[i]=i})
const positions=nodes.map((_,i)=>{
 const peers=nodes.filter((_,j)=>ranks[j]===ranks[i])
 const place=nodes.filter((_,j)=>j<i&&ranks[j]===ranks[i]).length
 return {x:600*(place+1)/(peers.length+1),y:48+ranks[i]*108}
})
const inset = Math.min(74, ...positions.map(p => p.x - 100))
const height=108*Math.max(...ranks)+78
return <div className="oop-relations">
<svg viewBox={`${inset} 9 ${600 - 2 * inset} ${height}`} role="img" aria-label={lesson.title+' relationships. '+links.map(l=>l.from+' '+l.label+' '+l.to).join('. ')}>
<defs><marker id="relation-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1L9 5 1 9Z" fill="var(--canvas)" stroke="currentColor"/></marker></defs>
{links.map((l,i)=>{
const a=positions[nodes.indexOf(l.from)],b=positions[nodes.indexOf(l.to)]
if(!a||!b)return null
const horizontal=a.y===b.y,dir=b.x>a.x?1:-1,down=b.y>a.y?1:-1
const x1=horizontal?a.x+dir*90:a.x,x2=horizontal?b.x-dir*90:b.x,y1=horizontal?a.y:a.y+down*29,y2=horizontal?b.y:b.y-down*29
return <g key={i} className={frame.focus===l.from||frame.focus===l.to?'active-edge':''}>
<path d={'M'+x1+' '+y1+'L'+x2+' '+y2} stroke="currentColor" fill="none" strokeWidth="1.8" markerEnd="url(#relation-arrow)" strokeDasharray={l.label==='implements'?'5 4':undefined}/>
<rect x={(x1+x2)/2-46} y={(y1+y2)/2-(horizontal?47:9)} width="92" height="18" rx="4" fill="var(--canvas)"/>
<text x={(x1+x2)/2} y={(y1+y2)/2-(horizontal?35:-3)} textAnchor="middle" fontSize="11" fill="currentColor">{l.label}</text></g>
})}
{nodes.map((name,i)=>{const p=positions[i];return <g key={name} role="button" tabIndex={0} aria-label={'Inspect class '+name} onClick={()=>setPicked(name)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setPicked(name)}}} className={'relation-node '+(frame.focus===name?'focused':'')}>
<rect x={p.x-90} y={p.y-29} width="180" height="58" rx="9"/>
<text x={p.x} y={p.y-5} textAnchor="middle" fontSize="14">{name}</text>
<text x={p.x} y={p.y+15} textAnchor="middle" fontSize="11">{frame.focus===name?'Active in this step':'Select to inspect'}</text></g>})}
</svg>
{picked&&<p className="relation-detail"><b>{picked}</b> · {links.filter(l=>l.from===picked||l.to===picked).map(l=>l.from+' '+l.label+' '+l.to).join(' · ')||lesson.relation}</p>}
<small>Arrows point to a parent, contract, or collaborator. Read each edge label for its meaning.</small>
</div>
}
