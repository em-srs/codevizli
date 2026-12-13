import { storeSetup, universitySetup } from './datasets'
export const languages = ['JavaScript', 'Python', 'SQL (PostgreSQL)'] as const
export type Language = (typeof languages)[number]
export type Row = Record<string, unknown>
export type Frame = {
  line: number
  variables: Row
  stack: string[]
  output: string
  note?: string
  phase?: string
  schemaPreview?: boolean
  count?: number
  table?: { columns: string[]; rows: Row[] }
}

export type Job = { language: Language; code: string; input: string }
export type Result = {
  frames: Frame[]
  error?: string
  schema?: { table_name: string; column_name: string; data_type: string }[]
}
export type Message = Result | { ready: true }
export type Example = Job & { name: string }

const employeeSetup = `CREATE TABLE employees (
  name text, team text, salary int
);
INSERT INTO employees VALUES
  ('Mira', 'Engineering', 96000),
  ('Leo', 'Design', 85000),
  ('Anya', 'Engineering', 112000),
  ('Sam', 'Design', 78000),
  ('Tara', 'Sales', 92000);`

export const examples: Example[] = [
  {
    language: 'JavaScript',
    name: 'Bubble sort',
    input: '',
    code: `function bubbleSort(arr) {
  const n = arr.length;

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (arr[j] > arr[j + 1]) {
        let temp = arr[j];
        arr[j] = arr[j + 1];
        arr[j + 1] = temp;
      }
    }
  }
  return arr;
}

const arr = [42, 18, 65, 30, 54, 12, 48, 24];
console.log(bubbleSort(arr));`,
  },
  {
    language: 'JavaScript',
    name: 'Binary search',
    input: '37',
    code: `const arr = [4, 9, 15, 21, 30, 37, 42, 50];
const target = Number(prompt());
let low = 0;
let high = arr.length - 1;

while (low <= high) {
  const mid = Math.floor((low + high) / 2);
  if (arr[mid] === target) {
    console.log("Found at index", mid);
    break;
  }
  if (arr[mid] < target) low = mid + 1;
  else high = mid - 1;
}`,
  },
  {
    language: 'JavaScript',
    name: 'Recursive factorial',
    input: '',
    code: `function factorial(n) {
  if (n <= 1) return 1;
  const result = n * factorial(n - 1);
  return result;
}

console.log(factorial(5));`,
  },
  {
    language: 'Python',
    name: 'Insertion sort',
    input: '',
    code: `def insertion_sort(arr):
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr

nums = [42, 18, 65, 30, 54, 12, 48, 24]
print(insertion_sort(nums))`,
  },
  {
    language: 'Python',
    name: 'Running sum',
    input: '2 4 1 8 6',
    code: `def running_sum(nums):
    for i in range(1, len(nums)):
        nums[i] += nums[i - 1]
    return nums

values = list(map(int, input().split()))
print(running_sum(values))`,
  },
  {
    language: 'SQL (PostgreSQL)',
    name: 'Top earners',
    input: employeeSetup,
    code: `SELECT name, salary
FROM employees
WHERE salary > 80000
ORDER BY salary DESC
LIMIT 3;`,
  },
  {
    language: 'SQL (PostgreSQL)',
    name: 'Team averages',
    input: employeeSetup,
    code: `SELECT team, AVG(salary)::int AS average
FROM employees
GROUP BY team
ORDER BY average DESC;`,
  },
  {
    language: 'SQL (PostgreSQL)',
    name: 'Store · Join orders',
    input: storeSetup,
    code: `SELECT product, SUM(price * quantity) AS revenue
FROM products
JOIN orders ON products.id = orders.product_id
GROUP BY product
ORDER BY revenue DESC;`,
  },
  {
    language: 'SQL (PostgreSQL)',
    name: 'University · Course ranks',
    input: universitySetup,
    code: `SELECT student, course, score,
  RANK() OVER (PARTITION BY course ORDER BY score DESC) AS rank
FROM scores
ORDER BY course, rank;`,
  },
  {
    language: 'SQL (PostgreSQL)',
    name: 'Update salaries',
    input: employeeSetup,
    code: `UPDATE employees SET salary = salary + 2000
WHERE team = 'Design'
RETURNING name, salary;`,
  },
  {
    language: 'SQL (PostgreSQL)',
    name: 'Insert a student',
    input: universitySetup,
    code: `INSERT INTO scores VALUES ('Mira', 'Math', 96)
RETURNING *;`,
  },
  {
    language: 'SQL (PostgreSQL)',
    name: 'Delete small orders',
    input: storeSetup,
    code: `DELETE FROM orders WHERE quantity < 3
RETURNING *;`,
  },
]
