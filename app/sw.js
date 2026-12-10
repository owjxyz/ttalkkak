const REVISION = '29ac684e7d624903'
const FILES = ["app/","assets/apple-touch-icon.png","assets/favicon-16.png","assets/favicon-32.png","assets/favicon.svg","assets/github.svg","assets/index-B0ct4Mpg.js","assets/index-CL9esy8m.css","assets/ttalkkak.png","assets/ttalkkak192x192.png","assets/ttalkkak512x512.png","manifest.json","phrase.json"]
/* global REVISION, FILES -- Injected by the production build. */
const scope = new URL(self.registration.scope)
const cachePrefix = `ttalkkak-precache:${scope.pathname}:`
const cacheName = cachePrefix + REVISION
const base = new URL('../', scope)
const urls = new Set(FILES.map(file => new URL(file, base).href))
const launchPath = new URL('index.html', scope).pathname

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(
    [...urls].map(url => new Request(url, { cache: 'reload', redirect: 'error' })),
  )))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names
      .filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== scope.origin) return
  url.hash = ''
  const home = request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === launchPath)
  const key = home ? scope.href : url.href
  if (!urls.has(key)) return
  event.respondWith(caches.match(key, { cacheName }).then(response => response ?? fetch(request)))
})
