/* Deja abrir el sistema sin internet: guarda la última versión de la página. Los datos no pasan por aquí. */
const C = 'ms360-app-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const k = u.pathname.endsWith('/app/') ? u.origin + u.pathname : e.request;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const x = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(k, x))) } return r }).catch(() => caches.match(k).then(r => r || Response.error())));
});
