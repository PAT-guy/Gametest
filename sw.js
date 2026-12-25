// Jeu hors connexion : le réseau d'abord (toujours la dernière version), le cache si la connexion manque.
const CACHE = 'dinos';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  e.respondWith(fetch(q.url, { cache: 'no-cache' }).then(r => { if (r.ok && !new URL(q.url).search) { const c = r.clone(); caches.open(CACHE).then(k => k.put(q, c)); } return r; }).catch(() => caches.match(q, { ignoreSearch: true })));
});
