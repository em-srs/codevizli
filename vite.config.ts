import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'

const assets = ['pyodide.asm.js', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']
const readAsset = (name: string) => readFileSync('node_modules/pyodide/' + name)

export default defineConfig({
  plugins: [
    react(),
    tailwind(),
    {
      name: 'local-runtime-assets',
      configureServer(server) {
        server.middlewares.use('/python', (req, res, next) => {
          const name = req.url?.slice(1).split('?')[0] ?? ''
          if (!assets.includes(name)) return next()
          if (name.endsWith('.wasm')) res.setHeader('Content-Type', 'application/wasm')
          if (name.endsWith('.js')) res.setHeader('Content-Type', 'text/javascript')
          res.end(readAsset(name))
        })
      },
      generateBundle() {
        this.emitFile({
          type: 'asset',
          fileName: 'os-notice.txt',
          source: readFileSync('vendor/os-visualized/NOTICE.txt'),
        })
        for (const name of assets) {
          this.emitFile({ type: 'asset', fileName: 'python/' + name, source: readAsset(name) })
        }
      },
    },
  ],
  optimizeDeps: {
    include: ['pgsql-ast-parser', '@babel/standalone', 'quickjs-emscripten'],
    exclude: ['@electric-sql/pglite', 'pyodide'],
  },
  worker: { format: 'es' },
})
