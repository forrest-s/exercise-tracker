import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// adds sw.js, which lets the app open without a connection
const serviceWorker = {
  name: 'service-worker',
  apply: 'build',
  enforce: 'post',
  generateBundle(options, bundle) {
    const code = readFileSync(new URL('service-worker.js', import.meta.url), 'utf8')
    // every browser that can run the app can use the woff2 fonts
    const files = Object.keys(bundle).filter(name => /\.(js|css|woff2)$/.test(name)).map(name => `/${name}`)
    // a new version for every change, which makes browsers load the new files
    const version = createHash('sha256').update(files.join() + bundle['index.html'].source + code).digest('hex').slice(0, 12)
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: `self.BUILD = ${JSON.stringify({ version, files })}\n${code}` })
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serviceWorker],
  // the server serves the app from client/build
  build: { outDir: 'build' },
  server: {
    port: 3000,
    proxy: { '/api': 'http://localhost:9000', '/auth': 'http://localhost:9000' }
  }
})
