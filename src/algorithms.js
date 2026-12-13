// Each visit emits a copyable view of the current state. The lesson also shows the uninstrumented source.
export function bubbleSort(a, emit) {
  for (let end = a.length - 1; end > 0; end--) {
    let moved = false
    for (let j = 0; j < end; j++) {
      emit(a, [j, j+1], 'Compare ' + a[j] + ' and ' + a[j+1], {end})
      if (a[j] > a[j + 1]) {
        ;[a[j], a[j + 1]] = [a[j + 1], a[j]]
        moved = true
        emit(a, [j, j+1], 'Swap the pair to move the larger value right', {end})
      }
    }
    if (!moved) break
    emit(a, [end], a[end] + ' is in its final position', {end:end-1})
  }
  return a
}

export function selectionSort(a, emit) {
  for (let i = 0; i < a.length - 1; i++) {
    let min = i
    for (let j = i + 1; j < a.length; j++) {
      if (a[j] < a[min]) min = j
      emit(a, [min,j], 'The smallest value seen since index ' + i + ' is ' + a[min], {start:i})
    }
    ;[a[i], a[min]] = [a[min], a[i]]
    emit(a, [i], 'Place ' + a[i] + ' at index ' + i, {start:i+1})
  }
  return a
}

export function insertionSort(a, emit) {
  for (let i = 1; i < a.length; i++) {
    const key = a[i]
    let j = i
    emit(a, [i], 'Insert ' + key + ' into the sorted prefix', {end:i})
    while (j > 0 && a[j - 1] > key) {
      a[j] = a[j - 1]
      j--
      emit(a, [j, j+1], 'Shift ' + a[j] + ' right to make room for ' + key)
    }
    a[j] = key
    emit(a, [j], 'Write ' + key + ' at position ' + j, {end:i})
  }
  return a
}

export function mergeSort(a, emit) {
  function sort(lo, hi) {
    if (hi - lo < 2) return
    const mid = Math.floor((lo + hi) / 2)
    emit(a, [lo,hi-1], 'Split indices ' + lo + '–' + (hi-1) + ' before index ' + mid)
    sort(lo, mid)
    sort(mid, hi)
    const left = a.slice(lo, mid)
    const right = a.slice(mid, hi)
    let i = 0, j = 0
    for (let k = lo; k < hi; k++) {
      if (j === right.length || (i < left.length && left[i] <= right[j])) a[k] = left[i++]
      else a[k] = right[j++]
      emit(a, [k], 'Merge the next smallest value ' + a[k] + ' into position ' + k)
    }
  }
  sort(0, a.length)
  return a
}

export function quickSort(a, emit) {
  function partition(lo, hi) {
    if (lo >= hi) return
    const pivot = a[hi]
    let i = lo
    for (let j = lo; j < hi; j++) {
      emit(a, [j,hi], 'Compare ' + a[j] + ' to pivot ' + pivot, {pivot:hi})
      if (a[j] <= pivot) {
        ;[a[i], a[j]] = [a[j], a[i]]
        emit(a, [i,j], 'Keep ' + a[i] + ' on the left of the pivot', {pivot:hi})
        i++
      }
    }
    ;[a[i], a[hi]] = [a[hi], a[i]]
    emit(a, [i], 'Pivot ' + pivot + ' is now fixed at index ' + i)
    partition(lo, i - 1)
    partition(i + 1, hi)
  }
  partition(0, a.length - 1)
  return a
}

export function heapSort(a, emit) {
  function sift(i, end) {
    while (2 * i + 1 < end) {
      let child = 2 * i + 1
      if (child + 1 < end && a[child + 1] > a[child]) child++
      emit(a,[i,child],'Compare the parent with its larger child',{end:end-1})
      if (a[i] >= a[child]) break
      ;[a[i], a[child]] = [a[child], a[i]]
      emit(a,[i,child],'Lift ' + a[i] + ' toward the root',{end:end-1})
      i = child
    }
  }
  for (let i = Math.floor(a.length/2)-1; i >= 0; i--) sift(i, a.length)
  for (let end = a.length-1; end > 0; end--) {
    ;[a[0], a[end]] = [a[end], a[0]]
    emit(a,[0,end],'Move maximum ' + a[end] + ' to the end',{end:end-1})
    sift(0, end)
  }
  return a
}

export function radixSort(a, emit) {
  const max = Math.max(...a)
  for (let place = 1; place <= max; place *= 10) {
    const buckets = Array.from({length:10}, () => [])
    for (const [i, value] of a.entries()) {
      const digit = Math.floor(value / place) % 10
      buckets[digit].push(value)
      emit(a,[i], 'Digit at place ' + place + ' is ' + digit + '. Add ' + value + ' to bucket ' + digit)
    }
    a = buckets.flat()
    emit(a, [], 'Collect buckets from 0 to 9, preserving their internal order')
  }
  return a
}

export function linearSearch({a, target}, emit) {
  for (let i = 0; i < a.length; i++) {
    emit(a,[i],'Compare ' + a[i] + ' with target ' + target, {start:i})
    if (a[i] === target) return i
  }
  return -1
}

export function binarySearch({a, target}, emit) {
  let lo = 0, hi = a.length - 1
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    emit(a,[mid],'Middle value ' + a[mid] + ' compared with target ' + target,{start:lo,end:hi})
    if (a[mid] === target) return mid
    if (a[mid] < target) lo = mid + 1
    else hi = mid - 1
    emit(a,[],lo > hi ? 'The search range is empty' : 'Narrow the range to ' + lo + '–' + hi,{start:lo,end:hi})
  }
  return -1
}

export function bfs({edges, start, size}, emit) {
  const neighbors = Array.from({length:size}, () => [])
  for (const [from, to] of edges) neighbors[from].push(to)
  const seen = new Set([start])
  const queue = [start]
  const order = []
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i]
    order.push(node)
    emit(order,[node],'Visit ' + node + ' from the front of the queue',{pending:queue.slice(i+1)})
    for (const to of neighbors[node]) {
      if (seen.has(to)) continue
      queue.push(to)
      seen.add(to)
      emit(order,[node,to],'Add ' + to + ' to the queue',{pending:queue.slice(i+1)})
    }
  }
  return order
}

export function dfs({edges, start, size}, emit) {
  const neighbors = Array.from({length:size}, () => [])
  for (const [from, to] of edges) neighbors[from].push(to)
  const seen = new Set()
  const path = []
  function visit(node) {
    seen.add(node)
    path.push(node)
    emit([...seen],[node],'Explore node ' + node,{pending:path})
    for (const to of neighbors[node]) {
      if (!seen.has(to)) visit(to)
    }
    path.pop()
    emit([...seen],[node],'Return from node ' + node,{pending:path})
  }
  visit(start)
  return [...seen]
}

export function dijkstra({edges,start,size}, emit) {
  const neighbors = Array.from({length:size}, () => [])
  for (const [from,to,w] of edges) neighbors[from].push([to,w])
  const distances = Array(size).fill(Infinity)
  const visited = new Set()
  distances[start] = 0
  while (visited.size < size) {
    let node = -1
    for (let i = 0; i < size; i++) {
      if (!visited.has(i) && distances[i] < (node < 0 ? Infinity : distances[node])) node = i
    }
    if (node < 0) break
    visited.add(node)
    emit([...visited],[node],'Finalize node ' + node + ' at distance ' + distances[node],{distances})
    for (const [to,weight] of neighbors[node]) {
      const cost = distances[node] + weight
      if (cost < distances[to]) distances[to] = cost
      emit([...visited],[node,to],'Best cost to reach ' + to + ' is ' + distances[to],{distances})
    }
  }
  return distances
}

export function bellmanFord({edges,start,size}, emit) {
  const distances = Array(size).fill(Infinity)
  distances[start] = 0
  for (let pass = 1; pass <= size; pass++) {
    let changed = false
    for (const [from,to,weight] of edges) {
      if (distances[from] === Infinity) continue
      const cost = distances[from] + weight
      emit([], [from,to], 'Pass ' + pass + ' · Try path ' + from + ' → ' + to + ' with cost ' + cost, {distances})
      if (cost < distances[to]) {
        if (pass === size) return null
        distances[to] = cost
        changed = true
        emit([], [to], 'Update distance to node ' + to + ' to ' + cost, {distances})
      }
    }
    if (!changed) break
  }
  return distances
}

export function stack(operations, emit) {
  const items = []
  for (const value of operations) {
    if (value === null) {
      const last = items.pop()
      emit(items,[],last === undefined ? 'The stack is empty' : 'Pop ' + last + ' from the top')
    } else {
      items.push(value)
      emit(items,[items.length-1],'Push ' + value + ' onto the top')
    }
  }
  return items
}

export function queue(operations, emit) {
  const items = []
  let front = 0
  for (const value of operations) {
    if (value === null) {
      const first = front < items.length ? items[front++] : undefined
      emit(items.slice(front),[],first === undefined ? 'The queue is empty' : 'Dequeue ' + first + ' from the front')
    } else {
      items.push(value)
      emit(items.slice(front),[items.length-front-1],'Enqueue ' + value + ' at the back')
    }
  }
  return items.slice(front)
}

export function linkedList(operations, emit) {
  let head = null
  for (const value of operations) {
    if (value === null) {
      head = head?.next ?? null
      emit(listValues(head),[], 'Remove the head if present')
    } else {
      const node = {value, next:null}
      if (!head) head = node
      else {
        let tail = head
        while (tail.next) {
          tail = tail.next
        }
        tail.next = node
      }
      emit(listValues(head),[listValues(head).length-1],'Append ' + value + ' at the tail')
    }
  }
  return head
}

export function circularList(operations, emit) {
  let tail = null
  for (const value of operations) {
    if (value === null) {
      if (tail?.next === tail) tail = null
      else if (tail) tail.next = tail.next.next
      emit(listValues(tail?.next),[], 'Remove the head and reconnect the ring')
    } else {
      const node = {value, next:null}
      node.next = tail ? tail.next : node
      if (tail) tail.next = node
      tail = node
      emit(listValues(tail.next),[listValues(tail.next).length-1],'Connect ' + value + ' back to the head')
    }
  }
  return tail?.next
}

export function hashMap(values, emit) {
  const buckets = Array.from({length:5}, () => [])
  for (const key of values) {
    const index = key % buckets.length
    const bucket = buckets[index]
    const found = bucket.find(pair => pair.key === key)
    if (found) found.count++
    else bucket.push({key, count:1})
    emit(values,[index],key + ' mod 5 = ' + index + (found ? ' · Increase count' : bucket.length > 1 ? ' · Resolve collision by chaining' : ' · Add key'),{buckets})
  }
  return buckets
}

export function redBlackTree(values, emit) {
  const red = node => Boolean(node?.red)
  function rotate(root, side, other) {
    const next = root[side]
    root[side] = next[other]
    next[other] = root
    next.red = root.red
    root.red = true
    return next
  }
  function insert(node, value) {
    if (!node) return {value,red:true,left:null,right:null}
    if (value < node.value) node.left = insert(node.left, value)
    if (value > node.value) node.right = insert(node.right, value)
    if (red(node.right) && !red(node.left)) node = rotate(node,'right','left')
    if (red(node.left) && red(node.left.left)) node = rotate(node,'left','right')
    if (red(node.left) && red(node.right)) {
      node.red = !node.red
      node.left.red = !node.left.red
      node.right.red = !node.right.red
    }
    return node
  }
  let root = null
  for (const value of values) {
    emit([], [value], 'Find the insertion point for ' + value,{root})
    root = insert(root, value)
    root.red = false
    emit([], [value], 'Rebalance after inserting ' + value + ' and keep the root black',{root})
  }
  return root
}

export function queens(n, emit) {
  const columns = []
  function place(row) {
    if (row === n) return true
    for (let col = 0; col < n; col++) {
      const safe = columns.every((c, r) => c !== col && Math.abs(col - c) !== row - r)
      emit(columns,[row,col],safe ? 'Safe square. Place a queen in row ' + (row+1) : 'A queen attacks this square. Try the next column',{conflict:!safe})
      if (!safe) continue
      columns.push(col)
      if (place(row+1)) return true
      columns.pop()
      emit(columns,[], 'Backtrack to row ' + (row+1))
    }
    return false
  }
  return place(0) ? columns : null
}

export function fibonacci(n, emit) {
  const calls = []
  function fib(k) {
    calls.push(k)
    emit(calls,[calls.length-1], k < 2 ? 'Base case · return ' + k : 'Split F(' + k + ') into F(' + (k-1) + ') and F(' + (k-2) + ')')
    const answer = k < 2 ? k : fib(k-1) + fib(k-2)
    emit(calls,[calls.length-1], 'Return F(' + k + ') = ' + answer)
    calls.pop()
    return answer
  }
  return fib(n)
}

function listValues(head) {
  const values = []
  let node = head
  while (node) {
    values.push(node.value)
    node = node.next
    if (node === head) break
  }
  return values
}
