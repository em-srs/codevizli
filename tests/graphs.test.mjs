import test from 'node:test'
import assert from 'node:assert/strict'
import {
  lessons,
  findLesson,
  record,
  sampleFor,
  recordGraph,
  parseGraph,
  randomGraph,
  weighted,
} from '../src/catalog.ts'

test('all lessons produce steps and the default graph follows input order', () => {
  for (const lesson of lessons) assert.ok(record(lesson, sampleFor(lesson)).steps.length, lesson.id)
  const last = (id) => {
    const lesson = findLesson(id)
    return record(lesson, sampleFor(lesson)).steps.at(-1)
  }
  assert.deepEqual(last('dfs').values, [0, 1, 3, 5, 2, 4])
  assert.deepEqual(last('bfs').values, [0, 1, 2, 3, 4, 5])
  for (const name of ['dijkstra', 'bellman-ford'])
    assert.deepEqual(last(name).distances, [0, 3, 2, 6, 5, 8])
})

test('graph mode affects both playback and exported code', () => {
  for (const item of lessons.filter((x) => x.category === 'graph')) {
    const graph = parseGraph(item, { input: weighted(item) ? '0 1 3, 1 2 2' : '0 1, 1 2', target: '2' })
    const last = recordGraph(item, graph).steps.at(-1)
    assert.deepEqual(last.distances ?? last.values, weighted(item) ? [Infinity, Infinity, 0] : [2])
    const both = recordGraph(item, { ...graph, directed: false })
    assert.equal(both.argument.edges.length, 4)
    const end = both.steps.at(-1)
    assert.deepEqual(end.distances ?? end.values, weighted(item) ? [5, 2, 0] : [2, 1, 0])
    for (let i = 0; i < 20; i++) {
      const random = randomGraph(i % 2 === 1, weighted(item))
      const step = recordGraph(item, random).steps.at(-1)
      assert.equal(
        (step.distances ?? step.values).filter(Number.isFinite).length,
        random.positions.length,
      )
    }
  }
})

test('invalid paste, duplicates and negative weights', () => {
  const item = findLesson('dijkstra')
  const run = (input) => record(item, { input, target: '0' })
  for (const invalid of ['0 1', '0 0 3', '0 1 -1', '0 1 5, 0 1 2', '0 8 1', '0 1 100'])
    assert.throws(() => run(invalid))
  const negative = record(findLesson('bellman-ford'), { input: '0 1 -2, 1 0 1', target: '0' })
  assert.match(negative.steps.at(-1).note, /negative cycle/)
})
