const cacheName = "mycargallery-core-v1";
const scope = self.registration.scope;
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((cache) =>
        cache.addAll([
          scope,
          scope + "manifest.webmanifest",
          scope + "assets/mcg-192.png",
          scope + "assets/mcg-512.png",
          scope + "previews/index.json",
          ...[/* bundled files */].map(file=>scope+file),
        ]),
      ),
  ),
);
self.addEventListener("activate", event=>event.waitUntil(self.clients.claim()))
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || !req.url.startsWith(scope)) return;
  const page = req.mode === "navigate";
  if (!page && !/\.(js|css|webmanifest|json|png|webp|svg|ico)$/.test(req.url))
    return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(cacheName);
      const key = page ? scope : req;
      try {
        const result = await fetch(req);
        if (
          result.ok &&
          (!page || result.headers.get("content-type")?.includes("text/html"))
        )
          await cache.put(key, result.clone()).catch(() => {});
        return result;
      } catch {
        return (await cache.match(key)) || Response.error();
      }
    })(),
  );
});
