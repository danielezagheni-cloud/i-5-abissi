// Dopo la prima apertura l'app parte anche senza internet. Cambia V a ogni versione.
const V = 'golf-4', F = ['./', 'index.html', 'style.css', 'app.js', 'geo.js', 'osm.js', 'map.js', 'demo.js', 'manifest.webmanifest', 'campi/elenco.json', 'lib/maplibre-gl.js', 'lib/maplibre-gl.css', 'font/barlow-latin-400-normal.woff2', 'font/barlow-latin-600-normal.woff2', 'font/barlow-condensed-latin-600-normal.woff2', 'font/barlow-condensed-latin-700-normal.woff2', 'icone/icona-180.png', 'icone/icona-192.png', 'icone/icona-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('golf-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
