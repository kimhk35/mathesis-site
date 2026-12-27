// MATHESIS 서비스 워커 · 영상과 큰 파일은 저장하지 않고, 인터넷이 끊겼을 때 안내 화면만 보여 준다
const CACHE = 'mathesis-shell-pages-v2';
const OFFLINE = new URL('offline.html',self.registration.scope).href;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll([OFFLINE, new URL('assets/app-icons/icon-192.png', self.registration.scope).href])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('mathesis-shell-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return; // 페이지 이동만 맡고 영상·그림 요청은 건드리지 않는다
  e.respondWith(fetch(e.request).catch(() => caches.match(OFFLINE)));
});
