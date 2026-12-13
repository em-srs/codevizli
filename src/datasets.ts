import type { Example } from './model'

const company = `CREATE TABLE departments (name text PRIMARY KEY, location text);
INSERT INTO departments VALUES
 ('Engineering','Bengaluru'), ('Marketing','London'),
 ('HR','Chicago'), ('Finance','Mumbai');
CREATE TABLE employees (
  id int PRIMARY KEY, name text, department text REFERENCES departments(name),
  salary int, age int, country text
);
INSERT INTO employees VALUES
 (1,'Alice Johnson','Engineering',95000,32,'USA'),
 (2,'Bob Smith','Marketing',72000,28,'UK'),
 (3,'Carol White','Engineering',88000,35,'Canada'),
 (4,'David Lee','HR',65000,42,'USA'),
 (5,'Eva Martinez','Engineering',102000,29,'Spain'),
 (6,'Frank Brown','Marketing',58000,24,'USA'),
 (7,'Grace Kim','Engineering',115000,38,'South Korea'),
 (8,'Henry Wilson','HR',70000,31,'UK'),
 (9,'Isla Clarke','Marketing',63000,26,'Australia'),
 (10,'Jack Turner','Engineering',78000,30,'USA');`

export const storeSetup = `CREATE TABLE products (id int, product text, price int);
INSERT INTO products VALUES (1, 'Notebook', 12), (2, 'Pen', 3), (3, 'Mug', 18);
CREATE TABLE orders (product_id int, quantity int);
INSERT INTO orders VALUES (1, 3), (1, 2), (2, 5), (3, 1);`

export const universitySetup = `CREATE TABLE scores (student text, course text, score int);
INSERT INTO scores VALUES
  ('Kai', 'Math', 92), ('Zoya', 'Math', 86),
  ('Anya', 'Physics', 94), ('Tara', 'Physics', 88);`

function dataset(
  name: string,
  input: string,
  queries: Record<string, string>,
  challenge: { task: string; hint: string; answer: string[]; table: string },
) {
  const example = (name: string, code: string): Example => ({
    language: 'SQL (PostgreSQL)',
    name,
    input,
    code,
  })
  const examples = Object.entries(queries).map(([name, code]) => example(name, code))
  const starter = example('Starter', '-- ' + challenge.task + '\nSELECT * FROM ' + challenge.table + ';')
  return { name, input, examples, challenge, starter }
}

export const datasets = [
  dataset(
    'Company HR',
    company,
    {
      'All Employees': 'SELECT * FROM employees;',
      'High Earners': `SELECT name, department, salary
FROM employees
WHERE salary > 80000
ORDER BY salary DESC;`,
      'Dept Average Salary': `SELECT department, AVG(salary)::int AS average_salary
FROM employees
GROUP BY department
ORDER BY average_salary DESC;`,
      'Top Departments': `SELECT department, COUNT(*) AS headcount
FROM employees
GROUP BY department
HAVING COUNT(*) >= 3
ORDER BY headcount DESC;`,
      'Young Engineers': `SELECT name, age
FROM employees
WHERE department = 'Engineering'
  AND age <= 30
ORDER BY age;`,
      'Advanced Query': `SELECT id, name, department, salary,
  CASE
    WHEN salary >= 100000 THEN 'High Salary'
    WHEN salary >= 70000 THEN 'Medium Salary'
    ELSE 'Low Salary'
  END AS salary_category
FROM employees
WHERE department IN ('Engineering', 'Marketing')
  AND country ILIKE '%a%'
  AND salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC;`,
      'Self-Join': `SELECT a.name AS employee, b.name AS colleague
FROM employees a
JOIN employees b ON a.department = b.department
  AND a.id < b.id
ORDER BY employee;`,
      'Window Functions': `SELECT name, department, salary,
  RANK() OVER (PARTITION BY department ORDER BY salary DESC) AS rank
FROM employees
ORDER BY department, rank;`,
      'DELETE Example': `DELETE FROM employees
WHERE salary < 60000
RETURNING *;`,
      'UPDATE Example': `UPDATE employees SET salary = salary + 2000
WHERE department = 'HR'
RETURNING name, salary;`,
      'INSERT Example': `INSERT INTO employees VALUES
  (11, 'Kiran Rao', 'Finance', 84000, 31, 'India')
RETURNING *;`,
      'CREATE TABLE': 'CREATE TABLE offices (id int PRIMARY KEY, city text);',
      'DROP TABLE': 'DROP TABLE employees;',
      'ALTER TABLE ADD': 'ALTER TABLE employees ADD COLUMN email text;',
      'Department Offices': `SELECT e.name, d.location
FROM employees e
JOIN departments d ON e.department = d.name
ORDER BY e.name;`,
    },
    {
      table: 'employees',
      task: 'Return only the name of the highest-paid employee.',
      answer: ['Grace Kim'],
      hint: 'Sort by salary in descending order and use LIMIT.',
    },
  ),
  dataset(
    'E-Commerce',
    storeSetup,
    {
      'Join Orders': `SELECT product, SUM(price * quantity) AS revenue
FROM products
JOIN orders ON products.id = orders.product_id
GROUP BY product
ORDER BY revenue DESC;`,
      'All Products': 'SELECT * FROM products;',
      'Large Orders': 'SELECT * FROM orders\nWHERE quantity > 2\nORDER BY quantity DESC;',
      'Delete Small Orders': 'DELETE FROM orders WHERE quantity < 3\nRETURNING *;',
    },
    {
      table: 'orders',
      task: 'Return the total quantity across all orders as one value.',
      answer: ['11'],
      hint: 'Use SUM on the quantity column.',
    },
  ),
  dataset(
    'University',
    universitySetup,
    {
      'Course Ranks': `SELECT student, course, score,
  RANK() OVER (PARTITION BY course ORDER BY score DESC) AS rank
FROM scores
ORDER BY course, rank;`,
      'All Scores': 'SELECT * FROM scores;',
      'Course Averages': 'SELECT course, AVG(score)::int AS average\nFROM scores\nGROUP BY course;',
      'Insert Student': "INSERT INTO scores VALUES ('Mira', 'Math', 96)\nRETURNING *;",
    },
    {
      table: 'scores',
      task: 'Return only Math students’ names in ascending order of score.',
      answer: ['Zoya', 'Kai'],
      hint: 'Use WHERE to select Math and order by score.',
    },
  ),
]
export const sqlExamples = datasets.flatMap((d) => [...d.examples, d.starter])
export const initialQuery = datasets[0].examples[1]
