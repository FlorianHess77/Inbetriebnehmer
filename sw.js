// Offline-Betrieb: alle Dateien beim ersten Besuch speichern, danach zuerst das Netz, sonst der Speicher.
// Der Speicher gilt für die ganze Domain, darum nur Einträge mit eigenem Namen anfassen.
const PRE = 'stoerdienst-', CACHE = PRE + '5';
const FILES = ['./', 'index.html', 'style.css', 'sim.js', 'tor.js', 'pumpe.js', 'grafik.js', 'data.js', 'app.js', 'install.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  ...[400, 500, 600].map(w => `fonts/barlow-latin-${w}-normal.woff2`),
  ...[500, 600, 700].map(w => `fonts/barlow-semi-condensed-latin-${w}-normal.woff2`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE)
  .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(n => n.startsWith(PRE) && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) e.waitUntil(c.put(e.request, r.clone())); return r; });
    if (!hit) return net.catch(async err => { if (e.request.mode === 'navigate') return c.match('index.html'); throw err; });
    return Promise.race([net.then(r => r.ok ? r : hit).catch(() => hit), new Promise(r => setTimeout(() => r(hit), 3000))]);
  })());
});
