// Posdata: la app funciona sin internet. Al cambiar algo, sube el número de CACHE.
const CACHE = 'posdata-v2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png',
  ...['cartel', 'cursiva', 'libro', 'mano', 'maquina', 'maquina-negrita', 'pixel', 'redonda', 'revista'].map((f) => `./letras/${f}.woff2`)];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
// Solo borra cachés de Posdata: en eryowi.github.io viven también las otras apps
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('posdata-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const ya = await c.match(req, { ignoreSearch: true });
    const red = fetch(req).then((r) => { if (r && r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
    if (ya) { e.waitUntil(red); return ya; }
    return (await red) || (req.mode === 'navigate' && (await c.match('./index.html'))) || Response.error();
  }));
});
