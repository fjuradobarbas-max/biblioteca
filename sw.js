// La página y el índice se piden a internet y, si no hay, se usa la copia guardada.
// Los cuentos no cambian de contenido sin cambiar de nombre: se sirven de la copia.
const APP = 'app', BOOKS = 'cuentos';
const SHELL = ['./', 'fredoka.woff2', 'manifest.webmanifest', 'icono-192.png', 'datos/clave.json', 'datos/indice.bin'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL))) });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const book = /\/datos\/[0-9a-f]{24}\.bin$/.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(book ? BOOKS : APP), hit = await c.match(e.request, { ignoreSearch: true });
    if (book && hit) return hit;
    try {
      const r = await fetch(e.request, book ? {} : { cache: 'no-cache', signal: hit ? AbortSignal.timeout(4000) : undefined });
      if (r.ok) c.put(e.request, r.clone()).catch(() => {});
      return r.ok || !hit ? r : hit;
    } catch (err) { if (hit) return hit; throw err }
  })());
});
