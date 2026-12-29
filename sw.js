importScripts('./precache.js');

const scope = new URL(self.registration.scope);
const cachePrefix = `my-library:${scope.pathname}:`;
const cacheName = cachePrefix + self.LIBRARY_RELEASE;
const shell = new URL('./index.html', scope).href;
const assets = new Set(self.LIBRARY_FILES.map(file => new URL(file, scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...assets].map(url => new Request(url, { cache: 'reload', credentials: 'same-origin' })));
    // Activate only after the entire new version is available offline.
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;

  const ownNavigation = request.mode === 'navigate' && (url.pathname === scope.pathname || url.pathname === new URL(shell).pathname);
  if (!ownNavigation && !assets.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(ownNavigation ? shell : request)) ?? fetch(request);
  })());
});
