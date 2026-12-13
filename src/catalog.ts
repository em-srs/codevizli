import * as algorithms from './algorithms.js'

export const topics = {
  sorting: 'Sorting',
  searching: 'Searching',
  graph: 'Graphs',
  'data-structure': 'Data Structures',
  backtracking: 'Backtracking',
  recursion: 'Recursion',
}
export type Topic = keyof typeof topics
export const topicKeys = Object.keys(topics) as Topic[]
type Runner = keyof typeof algorithms
export type Tree = { value: number; red: boolean; left: Tree | null; right: Tree | null }
export type Step = {
  values: number[]
  active: number[]
  note: string
  start?: number
  end?: number
  pivot?: number
  pending?: number[]
  distances?: number[]
  buckets?: { key: number; count: number }[][]
  root?: Tree | null
  conflict?: boolean
}
export type Lesson = {
  id: string
  title: string
  run: Runner
  category: Topic
  difficulty: 'Easy' | 'Medium' | 'Hard'
  time: string
  space: string
  summary: string
  tip: string
}

function lesson(
  category: Topic,
  run: Runner,
  id: string,
  title: string,
  difficulty: Lesson['difficulty'],
  time: string,
  space: string,
  summary: string,
  tip: string,
): Lesson {
  return { category, run, id, title, difficulty, time, space, summary, tip }
}

export const lessons = [
  lesson(
    'sorting',
    'bubbleSort',
    'bubble-sort',
    'Bubble Sort',
    'Easy',
    'O(n²)',
    'O(1)',
    'Compare neighboring values and swap each pair that is out of order.',
    'After each pass, the largest remaining value is fixed on the right. A pass with no swaps means the whole array is sorted.',
  ),
  lesson(
    'sorting',
    'selectionSort',
    'selection-sort',
    'Selection Sort',
    'Easy',
    'O(n²)',
    'O(1)',
    'Find the smallest remaining element and move it to the front.',
    'The sorted prefix grows by one each pass. Even an already sorted input still requires scanning the suffix.',
  ),
  lesson(
    'sorting',
    'insertionSort',
    'insertion-sort',
    'Insertion Sort',
    'Easy',
    'O(n²)',
    'O(1)',
    'Slide each new value into its place in a sorted prefix.',
    'The key is stored separately as larger values shift. A nearly sorted array needs very few shifts.',
  ),
  lesson(
    'sorting',
    'mergeSort',
    'merge-sort',
    'Merge Sort',
    'Medium',
    'O(n log n)',
    'O(n)',
    'Split an array in halves and merge the sorted pieces.',
    'Each level of merging handles all n elements. There are approximately log₂(n) levels.',
  ),
  lesson(
    'sorting',
    'quickSort',
    'quick-sort',
    'Quick Sort',
    'Medium',
    'O(n²)',
    'O(n)',
    'Partition values around a pivot and sort the two sides.',
    'Balanced partitions take O(n log n) time on average. With a last-element pivot, already sorted values produce the worst case shown here.',
  ),
  lesson(
    'sorting',
    'heapSort',
    'heap-sort',
    'Heap Sort',
    'Medium',
    'O(n log n)',
    'O(1)',
    'Build a max heap and move its root to the end repeatedly.',
    'In a zero-based heap the children of index i are at 2i + 1 and 2i + 2. The root always holds the maximum after sifting.',
  ),
  lesson(
    'sorting',
    'radixSort',
    'radix-sort',
    'Radix Sort',
    'Medium',
    'O(d(n + b))',
    'O(n + b)',
    'Group integers by digit, starting with the ones place.',
    'd is the number of digits and b is the base, here 10. Stable buckets preserve the ordering of lower digits.',
  ),
  lesson(
    'searching',
    'linearSearch',
    'linear-search',
    'Linear Search',
    'Easy',
    'O(n)',
    'O(1)',
    'Check each item in turn until a match appears.',
    'The first matching index wins. An absent target requires checking every value.',
  ),
  lesson(
    'searching',
    'binarySearch',
    'binary-search',
    'Binary Search',
    'Easy',
    'O(log n)',
    'O(1)',
    'Halve a sorted search range after each comparison.',
    'Inputs are sorted before the search. The reported index refers to that sorted array. Sorting cost is excluded.',
  ),
  lesson(
    'graph',
    'bfs',
    'bfs',
    'Breadth-First Search',
    'Medium',
    'O(V + E)',
    'O(V)',
    'Visit nodes one level at a time using a queue.',
    'Mark a node when it enters the queue to avoid duplicate visits. BFS gives shortest paths by edge count.',
  ),
  lesson(
    'graph',
    'dfs',
    'dfs',
    'Depth-First Search',
    'Medium',
    'O(V + E)',
    'O(V)',
    'Explore a branch completely before returning to its parent.',
    'The call stack tracks the active path. Marking nodes before recursion prevents infinite loops on cycles.',
  ),
  lesson(
    'graph',
    'dijkstra',
    'dijkstra',
    'Dijkstra’s Algorithm',
    'Medium',
    'O(V² + E)',
    'O(V)',
    'Find shortest paths from one source using nonnegative weights.',
    'The closest unvisited vertex is final because every remaining edge costs at least zero. Infinity means unreachable.',
  ),
  lesson(
    'graph',
    'bellmanFord',
    'bellman-ford',
    'Bellman–Ford',
    'Hard',
    'O(VE)',
    'O(V)',
    'Relax weighted edges repeatedly and detect negative cycles.',
    'Without a reachable negative cycle, a shortest path needs at most V − 1 edges. An improvement on pass V identifies a negative cycle.',
  ),
  lesson(
    'data-structure',
    'stack',
    'stack',
    'Stack',
    'Easy',
    'O(1)',
    'O(n)',
    'Push and pop values using last-in, first-out order.',
    'Only the top is accessible. The most recently pushed element leaves first, just like a function returning from the call stack.',
  ),
  lesson(
    'data-structure',
    'queue',
    'queue',
    'Queue',
    'Easy',
    'O(1)',
    'O(n)',
    'Enqueue at the back and dequeue from the front.',
    'A front index avoids shifting the whole array on removal. The first item to arrive leaves first.',
  ),
  lesson(
    'data-structure',
    'linkedList',
    'linked-list',
    'Linked List',
    'Easy',
    'O(n)',
    'O(n)',
    'Follow next pointers and append nodes to a chain.',
    'Appending requires walking to the tail in this head-only implementation. Removing the head takes constant time.',
  ),
  lesson(
    'data-structure',
    'circularList',
    'circular-linked-list',
    'Circular Linked List',
    'Medium',
    'O(1)',
    'O(n)',
    'Link the tail back to the head to form a ring.',
    'Keeping a tail reference gives direct access to the head via tail.next. Traversal stops when it returns to the start.',
  ),
  lesson(
    'data-structure',
    'hashMap',
    'hash-map',
    'Hash Map',
    'Medium',
    'O(n)',
    'O(n)',
    'Map integer keys to buckets and handle collisions with chains.',
    'This frequency map uses five buckets. Lookup is constant on average with short chains and linear when all keys collide.',
  ),
  lesson(
    'data-structure',
    'redBlackTree',
    'red-black-tree',
    'Red-Black Tree',
    'Hard',
    'O(log n)',
    'O(n)',
    'Insert keys while keeping a binary search tree balanced.',
    'Left-leaning red links, rotations and color flips preserve equal black depth. Repeated keys are stored once.',
  ),
  lesson(
    'backtracking',
    'queens',
    'n-queen',
    'N-Queens',
    'Hard',
    'O(n! · n²)',
    'O(n)',
    'Place one queen per row without sharing a column or diagonal.',
    'Two queens share a diagonal when the row and column differences have the same magnitude. Backtrack whenever a row has no safe square.',
  ),
  lesson(
    'recursion',
    'fibonacci',
    'fibonacci',
    'Fibonacci Sequence',
    'Easy',
    'O(2ⁿ)',
    'O(n)',
    'Follow recursive calls until they reach zero or one.',
    'F(0) = 0 and F(1) = 1. The two subproblems repeat many calls. Saving computed results reduces the time to O(n).',
  ),
]

export function byTopic(key: Topic) {
  return lessons.filter((item) => item.category === key)
}
export const findLesson = (id: string) => lessons.find((item) => item.id === id)
export const lessonUrl = (item: Lesson) => '/visualizer/' + item.id
export const isSequence = (item: Lesson) =>
  ['stack', 'queue', 'linkedList', 'circularList'].includes(item.run)
export const weighted = (item: Lesson) => ['dijkstra', 'bellmanFord'].includes(item.run)
export type Edge = [number, number, number]
export type Point = { x: number; y: number }
export type Graph = { positions: Point[]; edges: Edge[]; start: number; directed: boolean }
export const maxNodes = 8
export const maxEdges = 20
export type Sample = { input: string; target: string }

export function graphLayout(size: number): Point[] {
  if (size === 6)
    return [
      { x: 65, y: 155 },
      { x: 220, y: 59 },
      { x: 220, y: 244 },
      { x: 400, y: 59 },
      { x: 400, y: 244 },
      { x: 555, y: 155 },
    ]
  if (size === 1) return [{ x: 310, y: 155 }]
  return Array.from({ length: size }, (_, i) => {
    const angle = (i * 2 * Math.PI) / size + (size === 2 ? 0 : -Math.PI / 2)
    return { x: 310 + 230 * Math.cos(angle), y: 147 + 106 * Math.sin(angle) }
  })
}

export function randomGraph(directed: boolean, weightedEdges: boolean): Graph {
  const size = 5 + Math.floor(Math.random() * 4)
  const edges: Edge[] = []
  const random = (n: number) => Math.floor(Math.random() * n)
  const weight = () => (weightedEdges ? 1 + random(9) : 1)
  // Every node is reachable from 0, even when arrows only go one way.
  for (let i = 1; i < size; i++) edges.push([random(i), i, weight()])
  const candidates: Edge[] = []
  for (let u = 0; u < size; u++) {
    for (let v = u + 1; v < size; v++) {
      if (!edges.some(([a, b]) => a === u && b === v)) candidates.push([u, v, weight()])
    }
  }
  for (let i = 0; i < 2; i++) edges.push(...candidates.splice(random(candidates.length), 1))
  return { positions: graphLayout(size), edges, start: 0, directed }
}

export function parseGraph(item: Lesson, sample: Sample, directed = true): Graph {
  if (!sample.input.trim()) throw Error('Enter at least one edge.')
  const edges: Edge[] = sample.input
    .trim()
    .split(/,|\n/)
    .filter((entry) => entry.trim())
    .map((entry) => {
      const parts = entry.trim().split(/\s+/)
      if (parts.length !== (weighted(item) ? 3 : 2) || !parts.every((x) => /^-?\d+$/.test(x))) {
        throw Error(
          weighted(item)
            ? 'Use three numbers per edge, such as 0 1 4.'
            : 'Use two numbers per edge, such as 0 1.',
        )
      }
      const [from, to, weight = 1] = parts.map(Number)
      return [from, to, weight]
    })
  if (!edges.length || edges.length > maxEdges) throw Error('Enter 1 to ' + maxEdges + ' edges.')
  const size = Math.max(...edges.flatMap(([u, v]) => [u, v])) + 1
  if (size < 1 || size > maxNodes) throw Error('Use nodes numbered 0 to 7.')
  if (!sample.target.trim()) throw Error('Choose a start node.')
  return { positions: graphLayout(size), start: Number(sample.target), edges, directed }
}

export function sampleFor(item: Lesson, shuffle = false): Sample {
  const random = () => Math.floor(Math.random() * 85) + 10
  if (item.category === 'graph') {
    const edges = shuffle
      ? randomGraph(true, weighted(item)).edges
      : [
          [0, 1, 4],
          [0, 2, 2],
          [1, 3, 5],
          [2, 1, 1],
          [2, 4, 3],
          [4, 3, 1],
          [4, 5, 6],
          [3, 5, 2],
        ]
    return {
      input: edges.map(([u, v, w]) => u + ' ' + v + (weighted(item) ? ' ' + w : '')).join(', '),
      target: '0',
    }
  }
  if (item.run === 'fibonacci' || item.run === 'queens')
    return { input: item.run === 'queens' ? '4' : '5', target: '' }
  if (isSequence(item)) return { input: '12, 25, 38, -, 16, 49, -', target: '' }
  const values = shuffle ? Array.from({ length: 8 }, random) : [42, 18, 65, 30, 54, 12, 48, 24]
  return { input: values.join(', '), target: String(values[4]) }
}

export type Recording = { steps: Step[]; edges: Edge[]; size: number; argument: unknown; graph?: Graph }

export function recordGraph(item: Lesson, graph: Graph): Recording {
  const { positions, edges, start, directed } = graph
  const size = positions.length
  if (size < 1 || size > maxNodes) throw Error('Use 1 to ' + maxNodes + ' nodes.')
  const valid = (node: number) => Number.isInteger(node) && node >= 0 && node < size
  if (!valid(start)) throw Error('Choose a starting node from 0 to ' + (size - 1) + '.')
  if (edges.length > maxEdges) throw Error('Use up to ' + maxEdges + ' edges.')
  const seen = new Set<string>()
  for (const [from, to, w] of edges) {
    const key = directed || from < to ? from + '-' + to : to + '-' + from
    if (seen.has(key)) throw Error('There is already an edge between these nodes in this direction.')
    seen.add(key)
    if (!valid(from) || !valid(to) || from === to)
      throw Error('Choose two different nodes for each edge.')
    if (!Number.isInteger(w) || Math.abs(w) > 99) throw Error('Use integer weights between −99 and 99.')
    if (item.run === 'dijkstra' && w < 0) throw Error('Dijkstra requires nonnegative weights.')
  }
  // Preserve input order for neighbor visits. Only the algorithm needs the reverse arcs.
  const arcs: Edge[] = directed
    ? edges
    : edges.flatMap(([u, v, w]): Edge[] => [
        [u, v, w],
        [v, u, w],
      ])
  const argument = { edges: arcs, start, size }
  const steps: Step[] = []
  function emit(values: number[], active: number[], note: string, extra: Partial<Step> = {}) {
    steps.push(structuredClone({ values, active, note, ...extra }))
  }
  emit([], [start], 'Start at node ' + start)
  const answer = algorithms[item.run](argument, emit) as number[] | null
  if (!answer) emit([], [], 'A reachable negative cycle makes shortest distances undefined.')
  else if (weighted(item)) emit([], [], 'Shortest distances from node ' + start, { distances: answer })
  else emit(answer, [], 'Visit order · ' + answer.join(' → '))
  return { graph, steps, edges, size, argument }
}

export function record(item: Lesson, sample: Sample): Recording {
  if (item.category === 'graph') return recordGraph(item, parseGraph(item, sample))
  const steps: Step[] = []
  function emit(values: number[], active: number[], note: string, extra: Partial<Step> = {}) {
    steps.push(structuredClone({ values, active, note, ...extra }))
  }
  const run = algorithms[item.run] as (input: unknown, callback: typeof emit) => unknown
  const text = sample.input.trim().replaceAll('−', '-')
  const target = Number(sample.target)
  let size = 0
  let argument: unknown
  if (!text) throw Error('Enter an input to visualize.')
  if (item.run === 'queens' || item.run === 'fibonacci') {
    size = Number(text)
    const queens = item.run === 'queens'
    const range = queens ? [1, 8] : [0, 10]
    if (!Number.isInteger(size) || size < range[0] || size > range[1])
      throw Error('Enter an integer from ' + range.join(' to ') + '.')
    argument = size
    const answer = run(size, emit)
    if (queens)
      emit(
        (answer ?? []) as number[],
        [],
        answer ? 'All queens are safe.' : 'No solution exists for this board size.',
      )
    else emit([size], [0], 'F(' + size + ') = ' + answer)
  } else {
    const data = text.split(/[\s,]+/).map((s) => {
      if (isSequence(item) && s === '-') return null
      if (!/^\d{1,3}$/.test(s)) throw Error('Enter whole numbers between 0 and 999.')
      return Number(s)
    })
    if (data.length > 18) throw Error('Use up to 18 items per visualization.')
    argument = data
    if (item.category === 'data-structure') {
      run(data, emit)
    } else {
      const values = data as number[]
      if (item.run === 'binarySearch') values.sort((a, b) => a - b)
      emit(
        values,
        [],
        item.run === 'binarySearch' ? 'Start with the sorted array' : 'Start with the input array',
      )
      if (item.category === 'searching') {
        if (!sample.target.trim() || !Number.isInteger(target)) throw Error('Enter an integer to find.')
        argument = { a: values, target }
        const found = run(argument, emit) as number
        emit(
          values,
          found < 0 ? [] : [found],
          found < 0 ? target + ' is absent' : 'Found ' + target + ' at index ' + found,
        )
      } else {
        const sorted = run([...values], emit) as number[]
        emit(sorted, [], 'Complete · The array is sorted.', { end: -1 })
      }
    }
  }
  return { steps, edges: [], size, argument }
}
