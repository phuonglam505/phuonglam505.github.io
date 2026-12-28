const CACHE_NAME = "amlich-online-v20261228-16";
const CORE_ASSETS = [
  "/am-lich-online.html",
  "/am-lich-online.html?source=pwa",
  "/manifest-amlich.json",
  "/assets/logo-amlich.png",
  "/assets/icon-amlich-192.png",
  "/assets/icon-amlich-512.png",
  "/assets/avatar-lamhp.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Only cache same-origin assets; let weather & IP geolocation APIs go straight to network
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("/am-lich-online.html")))
  );
});
