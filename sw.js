// Guarda la app en el celular para abrirla sin conexión.
// Con internet, busca la versión nueva en segundo plano y la usa en la próxima apertura.
const CACHE = 'guardar-mi-oro-credito';
const ARCHIVOS = ['./', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png', 'icono-maskable.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const clave = e.request.mode === 'navigate' ? './' : e.request;
  const red = caches.open(CACHE).then(async c => {
    const r = await fetch(e.request.url, { cache: 'no-cache' });
    if (r.ok) await c.put(clave, r.clone());
    return r;
  });
  e.waitUntil(red.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(clave)).then(r => r || red));
});
