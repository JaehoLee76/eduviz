/* 수학 — 서비스워커
   목적: 홈 화면에 추가한 뒤 오프라인에서도 허브·문서가 열리게 한다.
   범위: 이 파일이 있는 mathlab/ 아래만 덮는다. 공용 스크립트(../adp/…)는 범위 밖이지만 캐시 목록에는 넣을 수 있다.
   전략: 문서는 network-first(최신 우선·오프라인이면 캐시), 그 밖은 cache-first. */
const CACHE_NAME = 'mathlab-v28';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './labs.js',
  '../adp/tutor.js',
  '../adp/qna.js',
  '../adp/drill.js',
  '../adp/today.js',
  '../js/feedback.js',
  '../adp/topics/index.js',
  '../adp/icon-192.png',
  '../adp/icon-512.png',
  '../adp/apple-touch-icon.png',
  './labs/0001-math00-intro.html',
  './labs/0002-math01-real-numbers.html',
  './labs/0003-math02-algebraic-expressions.html',
  './labs/0004-math03-equations.html',
  './labs/0005-math04-inequalities.html',
  './labs/0006-math05-functions.html',
  './labs/0007-math06-geometry-equations.html',
  './labs/0008-math07-exponents-logarithms.html',
  './labs/0009-math08-trigonometric-functions.html',
  './labs/0010-math09-plane-vectors.html',
  './labs/0011-math10-complex-plane.html',
  './labs/0012-math11-space-geometry.html',
  './labs/0013-math12-conic-sections.html',
  './labs/0014-math13-sequences.html',
  './labs/0015-math14-limits.html',
  './labs/0016-math15-permutations-combinations.html',
  './labs/0017-math16-probability.html',
  './labs/0018-math17-derivatives.html',
  './labs/0019-math18-applications-of-derivatives.html',
  './labs/0020-math19-integrals.html',
  './labs/0021-math20-applications-of-integration.html',
  './labs/0022-math21-matrices.html',
  './labs/0023-math22-linear-transformations.html',
  './labs/0024-math23-number-theory.html',
  './labs/0025-math24-set-theory.html',
  './labs/0026-math25-rigorous-limits.html',
  './labs/0027-math26-journey.html'
];

self.addEventListener('install', function(evt){
  evt.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){
      return cache.addAll(CORE_ASSETS);
    }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function(evt){
  evt.waitUntil(
    caches.keys().then(function(names){
      return Promise.all(names.map(function(name){
        if(name !== CACHE_NAME){ return caches.delete(name); }
      }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(evt){
  if(evt.request.method !== 'GET') return;

  // 문서(HTML)는 network-first: 새 내용이 있으면 항상 최신을 먼저 보여주고,
  // 캐시는 오프라인일 때만 쓴다. (cache-first면 색·내용을 바꿔도 옛 화면이 남는다.)
  var isDoc = evt.request.mode === 'navigate' ||
              (evt.request.headers.get('accept') || '').indexOf('text/html') >= 0;
  if(isDoc){
    evt.respondWith(
      fetch(evt.request).then(function(res){
        if(res && res.status === 200){
          var clone = res.clone();
          caches.open(CACHE_NAME).then(function(cache){ cache.put(evt.request, clone); });
        }
        return res;
      }).catch(function(){
        return caches.match(evt.request).then(function(cached){
          return cached || caches.match('./index.html');
        });
      })
    );
    return;
  }

  // 그 외 자산(아이콘 등)은 cache-first 유지.
  evt.respondWith(
    caches.match(evt.request).then(function(cached){
      if(cached) return cached;
      return fetch(evt.request).then(function(res){
        // 성공한 GET 응답은 다음 오프라인 방문을 위해 캐시에 채워 둔다.
        if(res && res.status === 200 && res.type === 'basic'){
          var clone = res.clone();
          caches.open(CACHE_NAME).then(function(cache){ cache.put(evt.request, clone); });
        }
        return res;
      }).catch(function(){
        // 오프라인이고 캐시에도 없는 경우: 문서 요청이면 허브로 대체.
        if(evt.request.mode === 'navigate'){ return caches.match('./index.html'); }
      });
    })
  );
});
