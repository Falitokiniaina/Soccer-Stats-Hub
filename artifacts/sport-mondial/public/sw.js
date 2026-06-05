// Self-destructing service worker.
// A previous version used a cache-first strategy that served a stale app shell
// (old index.html referencing hashed assets that no longer exist after a
// redeploy), causing a blank page for returning visitors. This version takes
// over, clears all caches, unregisters itself, and reloads open clients so
// they fetch the current build from the network.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const clients = await self.clients.matchAll({ type: "window" });
      clients.forEach((client) => client.navigate(client.url));
    })()
  );
});
