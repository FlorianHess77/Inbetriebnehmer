// Offline-Betrieb: Eine Version wird nur als Ganzes gespeichert und nur als Ganzes ausgeliefert, nie gemischt mit einer anderen.
// Die Prüfsummen schreibt "node tests/version.js" (vor jedem Hochladen ausführen).
// Der Speicher gilt für die ganze Domain, darum nur Einträge mit eigenem Namen anfassen.
const SUMS = {
 "index.html": "758de2540929",
 "style.css": "96895a8a9abf",
 "app.js": "cfeb5bce2e53",
 "bauen.js": "f97d008bd094",
 "data.js": "b6affd8e523f",
 "grafik.js": "a9b9f8d931d1",
 "install.js": "272ee0095d6f",
 "pumpe.js": "93af0cba5a42",
 "sim.js": "9ce6df79062c",
 "tor.js": "58aec4854374",
 "manifest.webmanifest": "c56c37e2b121",
 "icons/apple-touch-icon.png": "f4b7de8b6d95",
 "icons/icon-192.png": "58bc58f4d7d8",
 "icons/icon-512.png": "a23f886afccc",
 "fonts/barlow-latin-400-normal.woff2": "5b20bba5a570",
 "fonts/barlow-latin-500-normal.woff2": "00428572dc56",
 "fonts/barlow-latin-600-normal.woff2": "1b1776f7ffb1",
 "fonts/barlow-semi-condensed-latin-500-normal.woff2": "d267ddb72fa7",
 "fonts/barlow-semi-condensed-latin-600-normal.woff2": "596a03e99d8b",
 "fonts/barlow-semi-condensed-latin-700-normal.woff2": "052459ef7b74"
};
const PRE = 'stoerdienst-', CACHE = PRE + 'v' + SUMS['index.html'];
const own = async () => (await caches.keys()).filter(n => n.startsWith(PRE) && n !== CACHE);
// Fassungen bis 5 konnten Dateien mischen: Diese sofort ablösen und offene Fenster neu laden
const legacy = async () => (await own()).some(n => /^stoerdienst-\d$/.test(n));
const sum = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 12);

self.addEventListener('install', e => e.waitUntil((async () => {
  const got = await Promise.all(Object.keys(SUMS).map(async f => {
    const r = await fetch(`${f}?v=${SUMS[f]}`, { cache: 'reload' });
    if (!r.ok || await sum(await r.clone().arrayBuffer()) !== SUMS[f]) throw new Error('Version unvollständig: ' + f);
    return [f, r];
  }));
  const c = await caches.open(CACHE);
  await Promise.all(got.map(([f, r]) => c.put(f, r)));
  if (await legacy()) await self.skipWaiting();
})()));
self.addEventListener('message', e => { if (e.data === 'jetzt') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = await legacy();
  await Promise.all((await own()).map(n => caches.delete(n)));
  await self.clients.claim();
  if (old) for (const w of await self.clients.matchAll({ type: 'window' })) w.navigate(w.url).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL('./', location).pathname;
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(base)) return;
  const f = u.pathname.slice(base.length) || 'index.html';
  if (!SUMS[f]) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(f)).then(r => r || fetch(e.request)));
});
