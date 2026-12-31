/* حاسبة فهيم – يعمل التطبيق دون إنترنت بعد أول فتح */
const V = 'fcalc-v1';
const CORE = ['/calc/', '/calc/manifest.webmanifest', '/calc/icons/icon-192.png', '/calc/icons/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('fcalc-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin === location.origin && u.pathname.startsWith('/calc/')) {
    // page: network first (always newest), cache fallback offline
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r.mode === 'navigate' ? '/calc/' : r, cp)); } return res; }).catch(() => caches.match(r.mode === 'navigate' ? '/calc/' : r, { ignoreSearch: true })));
    return;
  }
  if (u.hostname === 'cdn.jsdelivr.net') {
    // fonts & KaTeX: cache first
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })));
  }
});
