import { basics, type Lesson } from './lessons.ts'
import { extended } from './extended.ts'
export const groups = ['All', 'Foundations', 'Encapsulation', 'Inheritance', 'Polymorphism', 'Abstraction', 'Relationships']
const metadata: Record<string, Partial<Lesson>> = {
objects: { group:'Foundations', language:'Java' },
constructors: {group:'Inheritance',language:'Java',classes:['Device','Laptop'],links:[{from:'Laptop',to:'Device',label:'extends'}]},
encapsulation: {group:'Encapsulation',language:'Java'},
polymorphism: {group:'Polymorphism',language:'Java',title:'Runtime polymorphism',classes:['Shape','Circle','Rectangle'],links:[{from:'Circle',to:'Shape',label:'extends'},{from:'Rectangle',to:'Shape',label:'extends'}]},
}
const initial: Lesson[] = [...basics.map(l=>({...l,...metadata[l.id]})), ...extended]
const focuses: Record<string,string[]> = {
 objects:['Counter','Counter','Counter','Counter','Counter'],
 constructors:['Laptop','Laptop','Device','Device','Laptop','Laptop'],
 encapsulation:['Account','Account','Account','Account','Account','Account'],
 polymorphism:['Shape','Circle','Circle','Circle','Rectangle','Rectangle','Rectangle'],
}
export const lessons: Lesson[] = initial.map(l=>({...l,frames:l.frames.map((f,i)=>({
 ...f,
 focus:f.focus??focuses[l.id]?.[i],
 phase:f.objects.length ? 'Runtime' : 'Compile time',
 stack:f.objects.length ? f.stack : [],
}))}))
