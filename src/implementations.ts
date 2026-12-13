import source from './algorithms.js?raw'
import type { Lesson } from './catalog'

export function implementation(item: Lesson, input: unknown, python: boolean) {
  const name = item.run
  if (python) {
    const literal = JSON.stringify(input).replaceAll('null', 'None')
    return pythonCode[name] + '\n\nprint(solve(' + literal + '))'
  }
  const fn = source.split('export function ' + name + '(')[1].split('\n}')[0]
  const plain = fn
    .split('\n')
    .filter((line) => !line.trim().startsWith('emit('))
    .join('\n')
    .replace(', emit)', ')')
  const call = name + '(' + JSON.stringify(input) + ')'
  const linked = name === 'linkedList' || name === 'circularList'
  const helper = linked
    ? '\n\nfunction listValues(' + source.split('function listValues(')[1].trim()
    : ''
  const result = linked ? 'listValues(' + call + ')' : call
  return 'function ' + name + '(' + plain + '\n}' + helper + '\n\nconsole.log(' + result + ')'
}

const pythonCode: Record<Lesson['run'], string> = {
  bubbleSort: `def solve(a):
    for end in range(len(a)-1, 0, -1):
        moved = False
        for j in range(end):
            if a[j] > a[j+1]:
                a[j], a[j+1] = a[j+1], a[j]
                moved = True
        if not moved:
            break
    return a`,
  selectionSort: `def solve(a):
    for i in range(len(a)-1):
        smallest = min(range(i, len(a)), key=a.__getitem__)
        a[i], a[smallest] = a[smallest], a[i]
    return a`,
  insertionSort: `def solve(a):
    for i in range(1, len(a)):
        key = a[i]
        while i > 0 and a[i-1] > key:
            a[i] = a[i-1]
            i -= 1
        a[i] = key
    return a`,
  mergeSort: `def solve(a):
    if len(a) < 2:
        return a
    mid = len(a) // 2
    left, right = solve(a[:mid]), solve(a[mid:])
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    return result + left[i:] + right[j:]`,
  quickSort: `def solve(a):
    def sort(lo, hi):
        if lo >= hi:
            return
        i = lo
        for j in range(lo, hi):
            if a[j] <= a[hi]:
                a[i], a[j] = a[j], a[i]
                i += 1
        a[i], a[hi] = a[hi], a[i]
        sort(lo, i-1)
        sort(i+1, hi)
    sort(0, len(a)-1)
    return a`,
  heapSort: `def solve(a):
    def sift(i, end):
        while 2*i+1 < end:
            j = 2*i+1
            if j+1 < end and a[j+1] > a[j]:
                j += 1
            if a[i] >= a[j]:
                break
            a[i], a[j] = a[j], a[i]
            i = j
    for i in range(len(a)//2-1, -1, -1):
        sift(i, len(a))
    for end in range(len(a)-1, 0, -1):
        a[0], a[end] = a[end], a[0]
        sift(0, end)
    return a`,
  radixSort: `def solve(a):
    place = 1
    while place <= max(a):
        buckets = [[] for _ in range(10)]
        for value in a:
            buckets[value // place % 10].append(value)
        a = [v for bucket in buckets for v in bucket]
        place *= 10
    return a`,
  linearSearch: `def solve(data):
    for i, x in enumerate(data["a"]):
        if x == data["target"]:
            return i
    return -1`,
  binarySearch: `def solve(data):
    a, target = data["a"], data["target"]
    lo, hi = 0, len(a)-1
    while lo <= hi:
        mid = (lo + hi)//2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid+1
        else:
            hi = mid-1
    return -1`,
  bfs: `from collections import deque

def solve(data):
    start = data["start"]
    graph = [[] for _ in range(data["size"])]
    for u, v, w in data["edges"]:
        graph[u].append(v)
    seen, order, queue = {start}, [], deque([start])
    while queue:
        u = queue.popleft()
        order.append(u)
        for v in graph[u]:
            if v not in seen:
                seen.add(v)
                queue.append(v)
    return order`,
  dfs: `def solve(data):
    graph = [[] for _ in range(data["size"])]
    for u, v, w in data["edges"]:
        graph[u].append(v)
    seen, order = set(), []
    def visit(u):
        seen.add(u)
        order.append(u)
        for v in graph[u]:
            if v not in seen:
                visit(v)
    visit(data["start"])
    return order`,
  dijkstra: `def solve(data):
    size = data["size"]
    graph = [[] for _ in range(size)]
    for u, v, w in data["edges"]:
        graph[u].append((v, w))
    dist = [float("inf")] * size
    dist[data["start"]] = 0
    pending = set(range(size))
    while pending:
        u = min(pending, key=dist.__getitem__)
        pending.remove(u)
        for v, w in graph[u]:
            dist[v] = min(dist[v], dist[u] + w)
    return dist`,
  bellmanFord: `def solve(data):
    dist = [float("inf")] * data["size"]
    dist[data["start"]] = 0
    for step in range(data["size"]):
        for u, v, w in data["edges"]:
            if dist[u]+w < dist[v]:
                if step == data["size"]-1:
                    return None
                dist[v] = dist[u]+w
    return dist`,
  stack: `def solve(operations):
    stack = []
    for x in operations:
        if x is not None:
            stack.append(x)
        elif stack:
            stack.pop()
    return stack`,
  queue: `from collections import deque

def solve(operations):
    queue = deque()
    for x in operations:
        if x is not None:
            queue.append(x)
        elif queue:
            queue.popleft()
    return list(queue)`,
  linkedList: `def solve(operations):
    head = None
    for value in operations:
        if value is None:
            if head:
                head = head[1]
        elif not head:
            head = [value, None]
        else:
            tail = head
            while tail[1]:
                tail = tail[1]
            tail[1] = [value, None]
    result = []
    while head:
        result.append(head[0])
        head = head[1]
    return result`,
  circularList: `def solve(operations):
    tail = None
    for value in operations:
        if value is None:
            if tail and tail[1] is tail:
                tail = None
            elif tail:
                tail[1] = tail[1][1]
        else:
            node = [value, None]
            node[1] = tail[1] if tail else node
            if tail:
                tail[1] = node
            tail = node
    if not tail:
        return []
    result, node = [], tail[1]
    while True:
        result.append(node[0])
        if node is tail:
            return result
        node = node[1]`,
  hashMap: `def solve(keys):
    buckets = [[] for _ in range(5)]
    for key in keys:
        bucket = buckets[key % 5]
        for pair in bucket:
            if pair[0] == key:
                pair[1] += 1
                break
        else:
            bucket.append([key, 1])
    return buckets`,
  redBlackTree: `def solve(values):
    def red(node):
        return node and node["red"]
    def rotate(root, side, other):
        next_node = root[side]
        root[side] = next_node[other]
        next_node[other] = root
        next_node["red"] = root["red"]
        root["red"] = True
        return next_node
    def insert(node, x):
        if not node:
            return dict(value=x, red=True, left=None, right=None)
        if x < node["value"]:
            node["left"] = insert(node["left"], x)
        elif x > node["value"]:
            node["right"] = insert(node["right"], x)
        if red(node["right"]) and not red(node["left"]):
            node = rotate(node, "right", "left")
        if red(node["left"]) and red(node["left"]["left"]):
            node = rotate(node, "left", "right")
        if red(node["left"]) and red(node["right"]):
            for part in (node, node["left"], node["right"]):
                part["red"] = not part["red"]
        return node
    root = None
    for x in values:
        root = insert(root, x)
        root["red"] = False
    return root`,
  queens: `def solve(n):
    columns = []
    def place(row):
        if row == n:
            return True
        for col in range(n):
            if all(c != col and abs(c-col) != row-r
                   for r, c in enumerate(columns)):
                columns.append(col)
                if place(row+1):
                    return True
                columns.pop()
        return False
    return columns if place(0) else None`,
  fibonacci: `def solve(n):
    if n < 2:
        return n
    return solve(n-1) + solve(n-2)`,
}
