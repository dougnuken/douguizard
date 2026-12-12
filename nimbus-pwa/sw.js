/* Nimbus PWA service worker: precache the shell, then cache-first with background refresh. */
const VERSION = 'nimbus-v10';
const ASSETS = [
  './', './styles.css', './app.js', './manifest.webmanifest',
  './fonts/geist.woff2', './fonts/geist-mono.woff2', './fonts/roboto.woff2',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const nav = req.mode === 'navigate';
  // Navigations: network first, cached shell ('./') only when offline. Never answer a navigation
  // with a redirected response (Vercel cleanUrls redirects /index.html → /), or Chrome shows an error page.
  if (nav) {
    e.respondWith(fetch(req).catch(() => caches.open(VERSION).then((c) => c.match('./')).then(clean)));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const hit = await cache.match(req);
    const net = fetch(req).then((res) => { if (res.ok && !res.redirected) cache.put(req, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});

// Copy a redirected response into a plain one so it can answer a navigation.
function clean(res) {
  if (!res || !res.redirected) return res;
  return res.blob().then((body) => new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers }));
}
