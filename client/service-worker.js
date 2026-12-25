// Lets the app open without a connection. vite.config.js puts the list of built files above this code
// and saves the result as build/sw.js.
const { version, files } = self.BUILD

const APP = `app-${version}`
// answers of the api. The app deletes them when the user logs out, see offline.js
const DATA = 'data'
const PAGE_TIMEOUT = 3000

self.addEventListener('install', event => {
  self.skipWaiting()
  event.waitUntil(caches.open(APP).then(cache => cache.addAll(['/', ...files].map(url => new Request(url, { cache: 'reload' })))))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names.filter(name => name !== APP && name !== DATA).map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

// the newest page, or the saved one when the server is slow or can't be reached
async function getPage(request) {
  const saved = await caches.match('/', { cacheName: APP })
  const latest = fetch(request)
  if (!saved) return latest
  const tooLong = new Promise(resolve => setTimeout(resolve, PAGE_TIMEOUT, saved))
  return Promise.race([latest, tooLong]).then(page => page.status >= 500 ? saved : page, () => saved)
}

// data is saved per user, so nobody ever sees what another user of this device loaded
function dataKey(request) {
  const token = request.headers.get('Authorization')
  if (!token) return request.url
  const { _id } = JSON.parse(atob(token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')))
  const url = new URL(request.url)
  url.searchParams.set('user', _id)
  return url.href
}

// always the newest data, and what was loaded last time only without a connection
async function getData(event) {
  const key = dataKey(event.request)
  try {
    const response = await fetch(event.request)
    if (response.ok) {
      const copy = response.clone()
      event.waitUntil(caches.open(DATA).then(cache => cache.put(key, copy)))
    }
    return response
  }
  catch (err) {
    const saved = await caches.match(key, { cacheName: DATA })
    if (saved) return saved
    throw err
  }
}

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  const { origin, pathname, hostname } = new URL(request.url)
  const isOurs = origin === self.location.origin

  if (request.mode === 'navigate' && isOurs) event.respondWith(getPage(request))
  else if (isOurs && files.includes(pathname)) {
    event.respondWith(caches.match(pathname, { cacheName: APP }).then(saved => saved || fetch(request)))
  }
  // hostname is the exercise catalog
  else if ((isOurs && pathname.startsWith('/api/')) || hostname === 'wger.de') event.respondWith(getData(event))
})
