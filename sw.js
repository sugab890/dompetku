// DompetKu Service Worker (dibuat dari SW_CODE di index.html)
const CACHE = 'dompetku-v1.0.0';
const OFFLINE_HTML = '<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DompetKu Offline</title><body style="font-family:sans-serif;text-align:center;padding:48px 20px;background:#F1F5F4;color:#0F172A"><div style="font-size:48px">📴</div><h2 style="color:#0F766E">DompetKu sedang offline</h2><p>Periksa koneksi internet Anda, lalu muat ulang halaman ini.</p></body></html>';
const PRECACHE = self.location.protocol === 'blob:' ? [] : ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(CACHE).then(ca => ca.put(r, c)); return res; })
      .catch(() => caches.match(r).then(m => m || new Response(OFFLINE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))));
    return;
  }
  const d = r.destination;
  if (['style','script','font','image'].includes(d) || r.url.indexOf('fonts.g') > -1) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(CACHE).then(ca => ca.put(r, c)); } return res; })));
  }
});
