// SecureVitae™ Service Worker - Self-destruct version
// This clears all old caches and unregisters itself so browsers always get fresh assets

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.map((key) => caches.delete(key)))
    ).then(() => {
      return self.registration.unregister();
    })
  );
  self.clients.claim();
});
