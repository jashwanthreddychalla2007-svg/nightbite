const STATIC_CACHE = 'nightbite-static-v1';
const OFFLINE_ASSETS = ['/', '/offline', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(STATIC_CACHE).then((cache) => cache.addAll(OFFLINE_ASSETS)));
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // NEVER cache authenticated API, cart, checkout, or payment endpoints
  if (url.pathname.startsWith('/api/') || event.request.method !== 'GET') {
    return;
  }
  event.respondWith(
    fetch(event.request).catch(() => caches.match(event.request).then((cached) => cached || caches.match('/offline'))),
  );
});
