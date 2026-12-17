/* 우리집 주식관리 — 오프라인에서도 앱 화면이 열리게 하는 파일
   앱을 고쳐서 다시 올릴 때는 아래 VERSION 숫자를 하나 올려 주세요. */
const VERSION = 'stock-app-v1';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // 시세 중계소(구글) 등 다른 사이트 요청은 저장하지 않고 그대로 보냄
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // 앱 파일: 인터넷이 되면 새 파일, 안 되면 저장해 둔 파일
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
  );
});
