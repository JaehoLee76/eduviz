/* ADP Master — 서비스워커
   목적: 홈 화면에 추가한 뒤 오프라인에서도 허브·실험실이 열리게 한다.
   전략: cache-first (설치 시 핵심 파일을 미리 저장, 이후 요청은 캐시 우선·실패 시 네트워크). */
const CACHE_NAME = 'adp-master-v92';
const CORE_ASSETS = [
  './',
  './index.html',
  './bda.html',
  './manifest.webmanifest',
  './tutor.js',
  './qna.js',
  './labs.js',
  './drill.js',
  '../js/feedback.js',
  './topics.html',
  './topics/index.js',
  './topics/test-statistic.js',
  './topics/sampling-distributions.js',
  './topics/degrees-of-freedom.js',
  './topics/population-definition.js',
  './topics/spread-terms.js',
  './topics/sd-not-a-limit.js',
  './topics/normal-curve-axes.js',
  './topics/qq-plot.js',
  './topics/assumption-failure.js',
  './topics/why-sqrt-n.js',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './labs/0012-prep-and-value.html',
  './labs/0001-fuel-economy-workflow.html',
  './labs/0008-distribution-family.html',
  './labs/0002-anova-lab.html',
  './labs/0003-real-regression-problem.html',
  './labs/0004-binomial-lab.html',
  './labs/0005-chisq-lab.html',
  './labs/0006-proportion-lab.html',
  './labs/0007-ttest-lab.html',
  './labs/0009-bayes-lab.html',
  './labs/0010-two-way-anova-lab.html',
  './labs/0011-nonparam-lab.html',
  './labs/0013-overfit-cv-lab.html',
  './labs/0014-bda01-analysis-workflow.html',
  './labs/0015-bda02-data-containers.html',
  './labs/0016-bda03-vectorize-views-functions.html',
  './labs/0017-bda04-tables-merge-group.html',
  './labs/0018-bda05-sql-reshape-scale.html',
  './labs/0019-bda06-figures-read-by-eye.html',
  './labs/0020-bda07-statistics-intro.html',
  './labs/0021-bda08-linear-regression.html',
  './labs/0022-bda09-prep-leak-eval.html',
  './labs/0023-bda10-classifiers.html',
  './labs/0024-bda11-project.html',
  './labs/0025-bda12-prediction-world.html',
  './labs/0026-bda13-regression-project.html',
  './labs/0027-bda14-preprocessing.html',
  './labs/0028-bda15-overfit-cv.html',
  './labs/0029-bda16-regression-metrics.html',
  './labs/0030-bda17-regularized-regression.html',
  './labs/0031-bda18-nonlinear-regression.html',
  './labs/0032-bda19-regression-trees.html',
  './labs/0033-bda20-model-roundup.html',
  './labs/0034-bda21-concrete-design.html',
  './labs/0035-bda22-classifier-metrics.html',
  './labs/0036-bda23-discriminant-linear.html',
  './labs/0037-bda24-nonlinear-classifiers.html',
  './labs/0038-bda25-classification-trees.html',
  './labs/0039-bda26-classifier-roundup.html',
  './labs/0040-bda27-class-imbalance.html',
  './labs/0041-bda28-job-scheduling.html',
  './labs/0042-bda29-predictor-importance.html',
  './labs/0043-bda30-feature-selection.html',
  './labs/0044-bda31-performance-factors.html',
  './labs/0045-bda32-data-and-database.html',
  './labs/0046-bda33-bigdata-value-datascience.html',
  './labs/0047-bda34-data-pipeline.html',
  './labs/0048-bda35-distributed-storage-compute.html',
  './labs/0049-bda36-analysis-planning.html',
  './labs/0050-bda37-master-plan-governance.html',
  './labs/0051-bda38-visual-insight.html',
  './labs/0052-bda39-what-how-to-draw.html',
  './labs/0053-bda40-clustering.html',
  './labs/0054-bda41-association-rules.html',
  './labs/0055-bda42-time-series.html',
  './labs/0056-bda43-text-mining.html',
  './labs/0057-bda44-social-network.html',
  './labs/0058-bda45-multivariate.html',
  './labs/0059-bda46-exam-prep-eda.html',
  './labs/0060-bda47-exam-prep-modeling.html',
  './labs/0061-bda48-written-exam.html',
  './labs/0062-bda49-subject1-data-understanding.html',
  './labs/0063-bda50-subject2-data-processing.html',
  './labs/0064-bda51-subject3-analysis-planning.html',
  './labs/0065-bda52-subject4-statistical-inference.html',
  './labs/0066-bda53-subject5-data-visualization.html',
  './labs/0067-bda54-hypothesis-test-types.html',
  './labs/0068-bda55-survival-quantile-bayes-lp.html'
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
