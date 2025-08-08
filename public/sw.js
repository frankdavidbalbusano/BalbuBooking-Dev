
// BalbuConnect Service Worker - Optimized for Replit
const CACHE_NAME = 'balbuconnect-v1';
const urlsToCache = [
  '/',
  '/manifest.json'
];

// Skip waiting and claim clients immediately
self.addEventListener('install', (event) => {
  console.log('SW: Installing...');
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('SW: Cache opened');
        // Only cache essential files that definitely exist
        return cache.addAll(urlsToCache.filter(url => url === '/' || url === '/manifest.json'));
      })
      .catch((error) => {
        console.warn('SW: Cache addAll failed:', error);
        // Don't fail the installation if caching fails
      })
  );
});

self.addEventListener('activate', (event) => {
  console.log('SW: Activating...');
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              console.log('SW: Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
    ])
  );
});

self.addEventListener('fetch', (event) => {
  // Only handle GET requests and skip API calls
  if (event.request.method !== 'GET' || event.request.url.includes('/api/')) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        if (response) {
          return response;
        }
        return fetch(event.request).catch(() => {
          // Return a basic response if network fails
          if (event.request.url.endsWith('/')) {
            return new Response('App temporarily offline', {
              status: 200,
              headers: { 'Content-Type': 'text/html' }
            });
          }
        });
      })
      .catch((error) => {
        console.warn('SW: Fetch failed:', error);
        return fetch(event.request);
      })
  );
});

// Handle messages from the main thread
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
