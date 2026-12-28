/* Mit Netz immer die neueste Fassung, ohne Netz (oder bei lahmem Netz nach 3 Sekunden) die gespeicherte */
const LAGER = 'fitnesstrainer-seite', DATEIEN = ['./', 'manifest.webmanifest', 'symbol-192.png', 'symbol-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(LAGER).then(c => c.addAll(DATEIEN))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const netz = fetch(e.request).then(async a => { if (a.ok) { const c = await caches.open(LAGER); await c.put(key, a.clone()); } return a; });
  e.waitUntil(netz.catch(() => {}));
  const alt = () => caches.open(LAGER).then(c => c.match(key));
  e.respondWith(Promise.race([netz, new Promise((_, nein) => setTimeout(nein, 3000))]).catch(async () => (await alt()) || netz));
});
