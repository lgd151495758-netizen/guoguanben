// 离线缓存：版本 341fdc599a
const CACHE = 'ggb-341fdc599a';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  // 先用缓存（离线秒开），同时后台拉新版本。
  // 只有确认是「过关本」自己的页面才更新缓存：托管网站暂停 / 过期 / 被劫持时，继续用旧版本。
  const isPage = e.request.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('.html');
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => {
    const net = fetch(e.request).then(async (res) => {
      if (!res || !res.ok) return hit || res;
      if (isPage) {
        const txt = await res.clone().text();
        if (txt.indexOf('name="ggb-app"') < 0) return hit || res;
      }
      const cp = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp));
      return res;
    }).catch(() => hit);
    return hit || net;
  }));
});
