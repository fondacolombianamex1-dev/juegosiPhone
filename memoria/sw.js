const CACHE = 'memoria-v1';
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.add('./')).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  // Con internet usa la última versión; sin internet, la guardada
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put('./', copia))); }
      return r;
    }).catch(() => caches.match('./'))
  );
});
