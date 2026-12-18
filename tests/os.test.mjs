import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { osLessons } from '../src/os/catalog.ts'

const directory = new URL('../vendor/os-visualized/', import.meta.url)
const course = readFileSync(new URL('course.js', directory), 'utf8')

test('the Codevizli index matches every OS lesson and step count', () => {
  const entries = [...course.matchAll(/id:`([\w-]+)`,title:`([^`]+)`,steps:(\d+)/g)]
  assert.equal(entries.length, 55)
  assert.equal(new Set(osLessons.map(item => item.topic)).size, 10)
  assert.deepEqual(osLessons.map(({ id, title, detail, href }) => [id, title, detail, href]),
    entries.map(([, key, title, steps]) => ['os:' + key, title, steps + ' steps', '/os#/' + key + '/1']))
})

test('the local language packs include every lesson', async () => {
  const packs = [...course.matchAll(/import\(`(\.\/[\w-]+\.js)`\)/g)]
  assert.equal(packs.length, 21)
  for (const [, name] of packs) {
    const { default: pack } = await import(new URL(name, directory).href)
    for (const { id } of osLessons) assert.ok(pack.lessons[id.slice(3)], name + ' ' + id)
  }
})
