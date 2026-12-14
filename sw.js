// 离线缓存：版本 0d3ab011b2
const CACHE = 'ggb-0d3ab011b2';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(FILES.map((f) => fetch(f, { cache: 'reload' }).then((r) => r.ok ? c.put(f, r) : null).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  const isPage = e.request.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('.html');
  if (isPage) {
    // 网页本体：联网优先绕过 HTTP 缓存（2.5s 超时自动回退离线缓存），确保更新一次到位
    e.respondWith((async () => {
      const hit = await caches.match(e.request, { ignoreSearch: true });
      try {
        const ctrl = new AbortController();
        const tid = setTimeout(() => ctrl.abort(), 2500);
        const res = await fetch(e.request, { cache: 'no-cache', signal: ctrl.signal });
        clearTimeout(tid);
        if (res && res.ok) {
          const txt = await res.clone().text();
          if (txt.indexOf('name="ggb-app"') >= 0) {
            const cp = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp));
            return res;
          }
        }
      } catch (_) {}
      return hit || fetch(e.request);
    })());
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
