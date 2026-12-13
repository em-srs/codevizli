import { loadPyodide } from 'pyodide'
import type { Job, Result } from './model'
import tracer from './trace.py?raw'

export async function execute(job: Job, ready: () => void): Promise<Result> {
  const py = await loadPyodide({
    indexURL: new URL('/python/', self.location.origin).href,
    jsglobals: Object.create(null),
  })
  ready()
  py.globals.set('_source', job.code)
  py.globals.set('_input', job.input)
  return JSON.parse(py.runPython(tracer))
}
