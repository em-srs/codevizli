import type { Job, Result } from './model'

self.onmessage = async ({ data }: MessageEvent<Job>) => {
  try {
    const runner = await (data.language === 'Python'
      ? import('./python')
      : data.language === 'JavaScript'
        ? import('./javascript')
        : import('./sql'))
    const result = await runner.execute(data, () => self.postMessage({ ready: true }))
    self.postMessage(result)
  } catch (error) {
    self.postMessage({ frames: [], error: String(error) } satisfies Result)
  }
}
