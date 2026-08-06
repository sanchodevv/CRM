if (self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1') {
  self.registration.unregister();
}

const CACHE_NAME = 'focuscrm-pwa-v1';
const urlsToCache = [
  '/',
  '/app',
  '/manifest.json',
  '/image.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(urlsToCache);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  // If we are on localhost, bypass service worker fetch interception entirely
  if (self.location.hostname === 'localhost' || self.location.hostname === '127.0.0.1') {
    return;
  }

  if (event.request.method !== 'GET') return;

  const url = event.request.url;
  // Bypass database requests, Vite client, hot reloading modules and browser extension files
  if (
    url.includes('supabase.co') || 
    url.includes('/@vite/') || 
    url.includes('/@react-refresh') || 
    url.includes('/src/') || 
    url.startsWith('chrome-extension:')
  ) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request);
    }).catch((err) => {
      console.warn('Fetch failed:', url, err);
      return new Response('Internet aloqasi yo\'q', { 
        status: 503, 
        headers: { 'Content-Type': 'text/plain; charset=utf-8' } 
      });
    })
  );
});
