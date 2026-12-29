/* 알고리즘 — 서비스워커
   목적: 초기 설치 시 앱 셸만 경량 선캐시하고, 개별 문서(labs/*.html)는 열람 시 런타임 캐시한다.
   전략: 문서(HTML)는 network-first, 그 외 자산은 cache-first. */
const CACHE_NAME = 'algolab-v28';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './labs.js',
  './stepper.js',
  '../js/algo_helpers.js',
  '../adp/tutor.js',
  '../adp/qna.js',
  '../adp/drill.js',
  '../adp/today.js',
  '../js/feedback.js',
  '../adp/topics/index.js',
  '../adp/icon-192.png',
  '../adp/apple-touch-icon.png'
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
