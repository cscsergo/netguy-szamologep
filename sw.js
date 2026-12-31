// NetguY Számológép – offline működés
const PREFIX = 'netguy-szamologep-';
const CACHE = PREFIX + 'v1';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'favicon.png', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

// Csak a saját régi gyorsítótárát törli, a többi NetguY appét nem
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Azonnal a mentett változat indul, a friss a háttérben töltődik le a következő nyitásra
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const fresh = caches.open(CACHE).then(c =>
    fetch(r.url, { cache: 'no-cache' }).then(async res => {
      if (res.ok) await c.put(r.url.split(/[?#]/)[0], res.clone());
      return res;
    }));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(r.url, { ignoreSearch: true }))
    .then(hit => hit || fresh));
});
