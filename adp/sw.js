/* ADP Master — 서비스워커
   목적: 초기 설치 시에는 앱 셸(허브·목차·공용 스크립트/아이콘)만 경량 선캐시하고,
         개별 실험실(labs/*.html)과 주제 본문(topics/*.js)은 열람 시 런타임 캐시한다.
   전략: 문서(HTML)는 network-first(최신 우선·오프라인 시 캐시), 그 외 자산은 cache-first. */
const CACHE_NAME = 'adp-master-v107';
const CORE_ASSETS = [
  './',
  './index.html',
  './topics.html',
  './manifest.webmanifest',
  './labs.js',
  './tutor.js',
  './qna.js',
  './drill.js',
  './today.js',
  '../js/feedback.js',
  './topics/index.js',
  './icon-192.png',
  './apple-touch-icon.png'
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

  evt.respondWith(
    caches.match(evt.request).then(function(cached){
      if(cached) return cached;
      return fetch(evt.request).then(function(res){
        if(res && res.status === 200 && res.type === 'basic'){
          var clone = res.clone();
          caches.open(CACHE_NAME).then(function(cache){ cache.put(evt.request, clone); });
        }
        return res;
      }).catch(function(){
        if(evt.request.mode === 'navigate'){ return caches.match('./index.html'); }
      });
    })
  );
});
