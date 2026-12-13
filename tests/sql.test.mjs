import test from 'node:test'
import assert from 'node:assert/strict'
import { datasets } from '../src/datasets.ts'
import { execute } from '../src/sql.ts'
for (const dataset of datasets) {
  test(dataset.name + ' examples run in fresh PostgreSQL databases', async () => {
    for (const example of dataset.examples) {
      const { frames, schema } = await execute(example, () => {})
      const result = frames.at(-1)
      console.log(example.name, frames.map((f) => f.phase + ' ' + f.count).join(' -> '))
      assert.equal(result.phase, 'Result')
      assert.ok(frames.length > 1, example.name)
      if (example.name === 'High Earners' || example.name === 'Advanced Query') {
        assert.deepEqual(
          frames.map((f) => f.phase),
          ['FROM', 'WHERE', 'SELECT', 'ORDER BY', 'Result'],
        )
        assert.equal(frames[0].count, 10)
        assert.equal(frames[0].table.columns.length, 6)
        assert.deepEqual(
          result.table.rows.map((r) => r.name),
          ['Grace Kim', 'Eva Martinez', 'Alice Johnson', 'Carol White'],
        )
        if (example.name === 'Advanced Query') {
          assert.equal(result.table.columns.length, 5)
          assert.deepEqual(
            result.table.rows.map((r) => r.salary_category),
            ['High Salary', 'High Salary', 'Medium Salary', 'Medium Salary'],
          )
        }
      }
      if (example.name === 'DROP TABLE') assert.ok(!schema.some((c) => c.table_name === 'employees'))
      if (example.name === 'ALTER TABLE ADD') assert.ok(schema.some((c) => c.column_name === 'email'))
    }
  })
}
