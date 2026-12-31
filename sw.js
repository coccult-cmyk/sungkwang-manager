/* 슼매니저 (성광교회 교역자·직원 업무 웹앱) — 최소 서비스 워커 (v59 · 홈 화면 앱 설치 조건)
   · 동료 출처(script.google.com 등 Apps Script doPost API) 요청과 POST 요청은 절대 캐시하지 않고 통과시킵니다.
   · 같은 출처의 정적 파일(HTML·아이콘·매니페스트)만 네트워크 우선으로 받아 두고, 오프라인일 때만 캐시를 씁니다. */
var CACHE = 'sungkwang-manager-v13';
var ASSETS = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll(ASSETS).catch(function () {});
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  // 서버 호출(POST)은 캐시하지 않고 그대로 보냅니다
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  // 다른 출처(script.google.com · script.googleusercontent.com 등)는 절대 캐시하지 않고 통과
  if (url.origin !== self.location.origin) return;
  // 쿼리가 붙은 주소(?k= 목장 리더 링크 등)는 캐시하지 않습니다
  if (url.search) return;
  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || caches.match('./index.html'); });
    })
  );
});
