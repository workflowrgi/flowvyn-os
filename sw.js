const CACHE_NAME = 'flowvyn-rgi-v4';
const STATIC_ASSETS = [
  './',
  './index.html',
  './Home.html',
  './ExecutiveOverview.html',
  './Pracetak.html',
  './ProduksiFinishing.html',
  './landing.html',
  './admin.html',
  './antriandesain.html',
  './Jobprint.html',
  './Jobcutting.html',
  './Statusproduksi.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './logo-rgi.png',
  './LOGO RGI 2023.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        STATIC_ASSETS.map((asset) => cache.add(asset))
      );
    }).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.hostname.includes('firebaseio.com') || url.hostname.includes('googleapis.com')) {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
