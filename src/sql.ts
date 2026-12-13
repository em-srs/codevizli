import { PGlite } from '@electric-sql/pglite'
import { parse, toSql } from 'pgsql-ast-parser'
import type { SelectFromStatement } from 'pgsql-ast-parser'
import type { Frame, Job, Row } from './model'

function stages(code: string) {
  const steps: { label: string; query: string }[] = []
  const statements = parse(code)
  if (statements.length !== 1 || statements[0].type !== 'select') return []
  const statement = statements[0]
  if (!statement.from || statement.for) return []
  const stage: SelectFromStatement = {
    type: 'select',
    from: statement.from,
    columns: [{ expr: { type: 'ref', name: '*' } }],
  }
  function save(label: string) {
    steps.push({ label, query: toSql.statement(stage) })
  }
  if (statement.from.some((source) => source.join)) {
    stage.from = [statement.from[0]]
    save('FROM')
    stage.from = statement.from
    save('JOIN')
  } else save('FROM')
  if (statement.where) {
    stage.where = statement.where
    save('WHERE')
  }
  stage.columns = statement.columns
  stage.distinct = statement.distinct
  stage.groupBy = statement.groupBy
  if (statement.groupBy) save('GROUP BY')
  if (statement.having) {
    stage.having = statement.having
    save('HAVING')
  }
  if (!statement.groupBy) save('SELECT')
  if (statement.orderBy) {
    stage.orderBy = statement.orderBy
    save('ORDER BY')
  }
  if (statement.limit) {
    stage.limit = statement.limit
    save('LIMIT')
  }
  return steps
}

export async function execute(job: Job, ready: () => void) {
  const db = new PGlite()
  await db.waitReady
  ready()
  if (job.input.trim()) await db.exec(job.input)
  const frames: Frame[] = []
  async function capture(label: string, query: string) {
    const { fields, rows, affectedRows } = await db.query<unknown[]>(query, [], { rowMode: 'array' })
    // Preserve both values when a join returns two columns with the same name.
    const used = new Set<string>()
    const columns = fields.map(({ name }) => {
      let key = name
      let n = 2
      while (used.has(key)) key = name + ' (' + n++ + ')'
      used.add(key)
      return key
    })
    const line = job.code.split('\n').findIndex((text) => text.toUpperCase().includes(label))
    const count = fields.length ? rows.length : (affectedRows ?? 0)
    const detail = count + (count === 1 ? ' row' : ' rows') + (count > 100 ? ' · first 100 shown' : '')
    frames.push({
      line: line < 0 ? 1 : line + 1,
      phase: label,
      count,
      table: {
        columns,
        rows: rows
          .slice(0, 100)
          .map((values) => Object.fromEntries(columns.map((key, i) => [key, values[i]]))),
      },
      stack: [],
      variables: {},
      note: label + ' · ' + detail,
      output: detail,
    })
  }

  // Intermediate tables are teaching queries. PostgreSQL runs the original SQL for the final result.
  const statement = job.code.replace(/^(?:\s|--[^\n]*\n|\/\*[\s\S]*?\*\/)+/, '')
  if (/^select\b/i.test(statement)) {
    try {
      await db.exec('BEGIN READ ONLY')
      for (const stage of stages(statement)) await capture(stage.label, stage.query)
    } catch {
      frames.length = 0
    } finally {
      await db.exec('ROLLBACK')
    }
  }
  const schemaQuery = `SELECT table_name, column_name, data_type FROM information_schema.columns
    WHERE table_schema = 'public' ORDER BY table_name, ordinal_position LIMIT 200`
  const ddl = /^(create|alter|drop)\s+table\b/i.test(statement)
  const mutation = /^(?:update|insert\s+into|delete\s+from)\s+([a-z_][a-z0-9_]*)\b/i.exec(statement)
  if (ddl) await capture('Before', schemaQuery)
  if (mutation) {
    try {
      await capture('Before', 'SELECT * FROM "' + mutation[1].toLowerCase() + '"')
    } catch {
      /* A more complex target may not have a simple table preview. */
    }
  }
  if (ddl) {
    await db.query(job.code)
    await capture('Result', schemaQuery)
    for (const frame of frames) frame.schemaPreview = true
  } else await capture('Result', job.code)
  if (/^(select|with)\b/i.test(statement)) {
    const plan = await db.query<Row>('EXPLAIN ' + job.code)
    frames.at(-1)!.output += '\n\nQuery plan\n' + plan.rows.map((r) => r['QUERY PLAN']).join('\n')
  }
  const schema = await db.query<{ table_name: string; column_name: string; data_type: string }>(
    schemaQuery,
  )
  return { frames, schema: schema.rows }
}
