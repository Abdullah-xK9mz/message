// Service worker: Web Push notifications (sound/vibration pattern chosen by the sender payload) and install support.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', () => {})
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
