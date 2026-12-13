/* 알고리즘 — 서비스워커
   목적: 홈 화면에 추가한 뒤 오프라인에서도 허브·문서가 열리게 한다.
   범위: 이 파일이 있는 algolab/ 아래만 덮는다. 공용 스크립트(../adp/…)는 범위 밖이지만 캐시 목록에는 넣을 수 있다.
   전략: 문서는 network-first(최신 우선·오프라인이면 캐시), 그 밖은 cache-first. */
const CACHE_NAME = 'algolab-v24';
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
  './stepper.js',
  '../js/algo_helpers.js',
  '../js/content_algo1.js',
  '../assets/ada.jpg',
  './labs/0001-algo00-intro.html',
  './labs/0002-algo01-complexity.html',
  './labs/0003-algo02-data-structures.html',
  './labs/0004-algo03-sorting.html',
  './labs/0005-algo04-search.html',
  './labs/0006-algo05-trees.html',
  './labs/0007-algo06-graphs.html',
  './labs/0008-algo07-dp.html',
  './labs/0009-algo08-paradigms.html',
  './labs/0010-algo-deep-number-theory.html',
  './labs/0011-algo-deep-geometry.html',
  './labs/0012-algo-deep-data-structures.html',
  './labs/0013-algo-deep-sorting.html',
  './labs/0014-algo-deep-strings.html',
  './labs/0015-algo-deep-balanced-trees.html',
  './labs/0016-algo-deep-advanced-trees.html',
  './labs/0017-algo-deep-weighted-graphs.html',
  './labs/0018-algo-deep-network-flow.html',
  './labs/0019-algo-deep-matching.html',
  './labs/0020-algo-deep-graph-dfs.html',
  './labs/0021-algo-deep-advanced-dp.html',
  './labs/0022-algo-deep-dp-optimization.html',
  './labs/0023-algo-deep-greedy-dc-np.html'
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
