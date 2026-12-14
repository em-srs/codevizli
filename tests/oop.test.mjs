import test from 'node:test'
import assert from 'node:assert/strict'
import { lessons } from '../src/oop/catalog.ts'
const lesson=id=>lessons.find(l=>l.id===id)
test('teaching frames reference valid objects, source lines and diagram nodes',()=>{
 assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length)
 for(const l of lessons) {
  assert.ok(l.frames.length>=4)
  for(const edge of l.links??[]) {assert.ok(l.classes.includes(edge.from));assert.ok(l.classes.includes(edge.to))}
  for(const f of l.frames) {
   assert.ok(f.line>=1 && f.line<=l.code.split('\n').length,l.id)
   assert.equal(new Set(f.objects.map(o=>o.id)).size,f.objects.length)
   for(const id of Object.values(f.refs))assert.ok(f.objects.some(o=>o.id===id),l.id+' '+id)
   assert.ok(l.classes.includes(f.focus),l.id)
   if(f.phase==='Compile time') {assert.deepEqual(f.objects,[]);assert.deepEqual(f.stack,[])}
  }
 }
})
test('overloading and virtual dispatch preserve the language-specific binding distinction',()=>{
 assert.deepEqual(lesson('overloading').frames.at(-1).output,['Object overload','String overload'])
 assert.equal(lesson('overloading').frames[1].phase,'Compile time')
 assert.deepEqual(lesson('virtual').frames.at(-1).output,['Base plain','Derived speak'])
 assert.equal(lesson('virtual').language,'C++')
})
test('composition and aggregation model distinct objects and shared references',()=>{
 const composition=lesson('composition').frames.at(-1)
 assert.equal(composition.objects.length,2)
 assert.equal(composition.objects.find(o=>o.type==='Engine').fields.running,'true')
 const aggregation=lesson('aggregation').frames.at(-1)
 assert.equal(aggregation.refs.teacher,aggregation.refs['m.mentor'])
 assert.equal(aggregation.refs.cs,undefined)
 assert.equal(aggregation.objects.filter(o=>o.type==='Teacher').length,1)
})
test('encapsulation rejects invalid input and virtual inheritance shares one base',()=>{
 const steps=lesson('encapsulation').frames
 assert.equal(steps[2].objects[0].fields['private balance'],100)
 assert.equal(steps.at(-1).objects[0].fields['private balance'],150)
 const diamond=lesson('diamond').frames.at(-1)
 assert.equal(diamond.objects.length,1)
 assert.deepEqual(diamond.objects[0].fields,{'shared Device.serial':42})
})
