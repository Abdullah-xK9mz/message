// Service worker: offline app shell + Web Push notifications.
// The shell (pages, hashed build assets, icons) is cached so the app opens with no connection.
// Chat data is cached separately in IndexedDB by the app itself; API calls stay network-only here.
const SHELL_CACHE = 'msg-shell-v2'
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-512.png', './icon.svg']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL)).catch(() => undefined))
  self.skipWaiting()
})
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== SHELL_CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()),
))
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return // Supabase API and media: always network
  // Hashed build assets are immutable: cache first.
  if (url.pathname.includes('/_next/')) {
    event.respondWith(caches.open(SHELL_CACHE).then(async (cache) => {
      const hit = await cache.match(req)
      if (hit) return hit
      const res = await fetch(req)
      if (res.ok) cache.put(req, res.clone())
      return res
    }))
    return
  }
  // Pages and other same-origin files: network first, cached copy when offline.
  event.respondWith((async () => {
    const cache = await caches.open(SHELL_CACHE)
    try {
      const res = await fetch(req)
      if (res.ok) cache.put(req.mode === 'navigate' ? './index.html' : req, res.clone())
      return res
    } catch (err) {
      const hit = (await cache.match(req)) || (await cache.match('./index.html')) || (await cache.match('./'))
      if (hit) return hit
      throw err
    }
  })())
})
self.addEventListener('push', (event) => {
  let data = {}
  try { data = event.data ? event.data.json() : {} } catch { data = { title: 'Message', body: event.data ? event.data.text() : '' } }
  const title = data.title || 'Message'
  const options = {
    body: data.body || '',
    icon: 'icon-512.png',
    badge: 'icon-512.png',
    tag: data.tag || undefined,
    renotify: Boolean(data.tag),
    vibrate: data.vibrate || [200, 100, 200],
    silent: data.silent === true,
    data: { url: data.url || './', conversationId: data.conversationId || null },
  }
  event.waitUntil(self.registration.showNotification(title, options))
})
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = new URL((event.notification.data && event.notification.data.url) || './', self.registration.scope).href
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if ('focus' in c) { c.navigate(url).catch(() => {}); return c.focus() } }
    return self.clients.openWindow(url)
  }))
})
