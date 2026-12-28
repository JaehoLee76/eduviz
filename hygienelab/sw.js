const CACHE_NAME = 'hygienelab-v8';
const CORE_ASSETS = [
  './',
  './index.html',
  './labs/0001-hyg00-intro.html',
  './labs/0002-hyg01-exposure-limits.html',
  './labs/0003-hyg02-ventilation.html',
  './labs/0004-hyg03-sampling-evaluation.html',
  './labs/0005-hyg04-noise-vibration.html',
  './labs/0006-hyg05-control-ppe-confined.html',
  './labs/0007-hyg06-physical-agents.html',
  './labs/0008-hyg07-toxicology.html',
  './labs/0009-hyg08-law-system.html',
  './labs/0010-hyg09-written-exam.html',
  './labs/0011-hyg10-oral-interview.html',
  './labs/0012-hyg11-trends-vision.html',
  './labs/0013-hyg12-stats-ergonomics-dust.html',
  './labs/0014-hyg13-epidemiology.html',
  './labs/0015-hyg14-iaq-fan-collector.html',
  './labs/0016-hyg15-calc-core.html',
  './labs/0017-hyg16-kosha-guide.html',
  './labs/0018-hyg17-vent-error.html',
  './labs/0019-hyg18-fan-duct-design.html',
  './labs/0020-hyg19-acoustics.html',
  './labs/0021-hyg20-ergo-law-essay.html',
  './labs/0022-hyg21-vent-advanced.html',
  './labs/0023-hyg22-sampling-analysis.html',
  './labs/0024-hyg23-tox-disease-adv.html'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(CORE_ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
