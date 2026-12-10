import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), {
    name: 'ttalkkak-precache',
    apply: 'build',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const worker = readFileSync(new URL('./src/sw.js', import.meta.url), 'utf8')
        const readPublic = file => readFileSync(new URL(`./public/${file}`, import.meta.url))
        const { icons } = JSON.parse(readPublic('manifest.json'))
        const publicFiles = [
          'manifest.json', 'phrase.json', 'assets/github.svg', 'assets/apple-touch-icon.png',
          'assets/favicon-16.png', 'assets/favicon-32.png', 'assets/favicon.svg',
          ...icons.map(({ src }) => src.replace(/^\.\//, '')),
        ]
        const files = Object.fromEntries(publicFiles.map(file => [file, readPublic(file)]))
        for (const [file, output] of Object.entries(bundle)) {
          files[file === 'index.html' ? 'app/' : file] = output.type === 'chunk' ? output.code : output.source
        }
        const revision = createHash('sha256').update(worker)
        const paths = Object.keys(files).sort()
        for (const file of paths) {
          revision.update(file).update('\0').update(files[file]).update('\0')
        }
        this.emitFile({ type: 'asset', fileName: 'app/index.html', source: files['app/'] })
        this.emitFile({
          type: 'asset', fileName: 'app/sw.js',
          source: `const REVISION = '${revision.digest('hex').slice(0, 16)}'\nconst FILES = ${JSON.stringify(paths)}\n${worker}`,
        })
      },
    },
  }],
  base: '/ttalkkak/',
})
