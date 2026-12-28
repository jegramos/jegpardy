// Keeps the pages and files already seen, so a refresh still works when the Wi-Fi drops.
const CACHE = 'jegpardy-v1'
const STATIC = '/_next/static/'

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(save(['/', '/play']))
})

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('message', (event) => event.waitUntil(save(event.data?.urls ?? [])))

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return

  // Built files never change under the same name.
  if (url.pathname.startsWith(STATIC)) {
    event.respondWith(caches.match(url.pathname).then((hit) => hit ?? fetchAndKeep(event, request)))
  } else if (request.mode === 'navigate') {
    event.respondWith(fetchAndKeep(event, request).catch(() => offlinePage(url)))
  }
})

async function fetchAndKeep(event, request) {
  const response = await fetch(request)
  if (response.ok) event.waitUntil(keep(request.url, response.clone()))
  return response
}

async function offlinePage(url) {
  const hit = await caches.match(url.pathname)
  if (hit) return hit
  if (url.pathname !== '/' && (await caches.match('/'))) return Response.redirect('/')
  return Response.error()
}

/** Stores a response, along with the files a page or stylesheet needs. */
async function keep(url, response) {
  const type = response.headers.get('content-type') ?? ''
  const text = /text\/(html|css)/.test(type) ? await response.clone().text() : ''
  const { pathname } = new URL(url, location.origin)
  const cache = await caches.open(CACHE)
  await cache.put(pathname, response)
  const needed = text.match(/\/_next\/static\/[^"'\\\s)<>]+/g) ?? []
  if (type.includes('text/css')) {
    for (const [, file] of text.matchAll(/url\(["']?(\.\.?\/[^"')]+)/g)) {
      needed.push(new URL(file, new URL(pathname, location.origin)).pathname)
    }
  }
  await save(needed)
}

async function save(urls) {
  await Promise.all(
    [...new Set(urls)].map(async (url) => {
      if (url.startsWith(STATIC) && (await caches.match(url))) return
      try {
        const response = await fetch(url)
        if (response.ok) await keep(url, response)
      } catch {
        // Offline already, so there is nothing to add.
      }
    }),
  )
}
