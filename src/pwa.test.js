import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { runInNewContext } from 'node:vm'
import { build } from 'vite'
import { watchAppPath } from './pwa.js'

test('an existing tab follows the installed app path when its window mode changes', () => {
  const base = '/ttalkkak/'
  const appPath = `${base}app/`

  for (const [pathname, standalone, expected] of [[base, false, appPath], [appPath, true, base]]) {
    const mode = Object.assign(new EventTarget(), { matches: standalone })
    const redirects = []
    const browser = {
      location: { pathname, replace: url => redirects.push(url) },
      navigator: {},
      matchMedia: () => mode,
    }

    assert.equal(watchAppPath(browser, base, appPath), true)
    assert.deepEqual(redirects, [])
    mode.matches = !standalone
    mode.dispatchEvent(new Event('change'))
    assert.deepEqual(redirects, [expected])
  }
})

test('the production service worker serves the installed start URL and leaves the browser home uncached', async () => {
  const { output } = await build({ build: { write: false }, logLevel: 'silent' })
  const worker = output.find(file => file.fileName === 'app/sw.js')
  assert.ok(worker, 'The build must scope the service worker to the installed app path')
  assert.ok(output.some(file => file.fileName === 'app/index.html'), 'The installed app must have an online entry point')
  const manifest = JSON.parse(readFileSync(new URL('../public/manifest.json', import.meta.url)))

  const base = 'https://example.test/ttalkkak/'
  const scope = new URL(manifest.start_url, base).href
  assert.equal(scope, `${base}app/`)
  const routes = new Map()
  const cached = new Set()
  const cachedResponse = new Response('cached')
  runInNewContext(worker.source, {
    URL, Request,
    self: {
      registration: { scope },
      addEventListener: (name, listener) => routes.set(name, listener),
    },
    caches: {
      open: async () => ({ addAll: async requests => requests.forEach(request => cached.add(request.url)) }),
      match: async url => cached.has(url) ? cachedResponse : undefined,
    },
  })
  await new Promise(resolve => routes.get('install')({ waitUntil: resolve }))
  const files = output.filter(file => /\.(js|css)$/.test(file.fileName) && file !== worker)
  for (const file of ['app/', 'phrase.json', 'manifest.json', 'assets/github.svg', ...files.map(file => file.fileName)]) {
    assert.ok(cached.has(base + file), `${file} must be precached`)
  }
  assert.ok(!cached.has(base), 'The browser home must stay uncached')
  const respond = (url, mode = 'navigate') => {
    let response
    routes.get('fetch')({ request: { method: 'GET', mode, url }, respondWith: value => { response = value } })
    return response
  }
  assert.equal(await respond(scope), cachedResponse)
  assert.equal(await respond(`${base}assets/github.svg#link-external`, 'same-origin'), cachedResponse, 'An SVG fragment must use the cached file')
  assert.equal(respond(base), undefined)
})
