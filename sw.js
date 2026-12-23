// Guarda la app para que funcione sin internet.
const CACHE = 'calistenia-202612231859';
const SHELL = ["./","./index.html","./manifest.webmanifest","./maplibre-gl.js","./maplibre-gl.css","./icon-180.png","./icon-192.png","./icon-512.png"];
// las fotos se guardan si se puede, sin frenar la instalación
const FOTOS = ["./foto/abs.webp","./foto/ancha.webp","./foto/bici.webp","./foto/empuje.webp","./foto/movilidad.webp","./foto/pesas.webp","./foto/piernas.webp","./foto/tecnica.webp","./foto/tiron.webp","./foto/torso.webp","./foto/trote.webp"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL).then(() => Promise.all(FOTOS.map(f => c.add(f).catch(() => {}))))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE && x.startsWith('calistenia-')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    // la página se pide primero a internet para mostrar siempre la última versión; sin señal o si demora, la guardada
    if (e.request.mode === 'navigate' && hit) return Promise.race([fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) c.put(e.request, r.clone()); return r.ok ? r : hit; }).catch(() => hit), new Promise(ok => setTimeout(() => ok(hit), 3000))]);
    const net = fetch(e.request).then(r => { if (r.ok && r.status === 200) c.put(e.request, r.clone()); return r; }).catch(() => hit || Response.error());
    return hit || net;
  }));
});
