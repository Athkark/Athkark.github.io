/* أذكارك - Service Worker (offline-first, multi-page) */
const CACHE = "athkark-v23";
const ASSETS = [
  "/",
  "/index.html",
  "/styles.css",
  "/app.js",
  "/manifest.json",
  "/SabahAthkar/",
  "/MasaaAthkar/",
  "/Athkar/",
  "/Athkar/Istiqadh/",
  "/Athkar/Libs/",
  "/Athkar/Khala/",
  "/Athkar/Wudu/",
  "/Athkar/Adhan/",
  "/Athkar/ToMasjid/",
  "/Athkar/Masjid/",
  "/Athkar/AfterSalah/",
  "/Athkar/Taam/",
  "/Athkar/Manzil/",
  "/Athkar/Safar/",
  "/Athkar/Nawm/",
  "/Athkar/Hamm/",
  "/Athkar/Marad/",
  "/Athkar/Matar/",
  "/Athkar/Istikhara/",
  "/Athkar/Mukhtara/",
  "/QuranReading/",
  "/QuranListening/",
  "/Sadaqah/",
  "/FAQ/",
  "/Aboutus/",
  "/logo.png",
  "/cover.jpg",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-maskable-512.png",
  "/apple-touch-icon.png",
  "/favicon-32.png",
  "/favicon-16.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;

  // Quran audio: let the browser stream directly (range requests), never cache.
  if (req.url.indexOf("/quran/") !== -1) return;

  // Navigations (page shells): network-first so updates show; fall back to the
  // cached page for that URL when offline, then to the home shell.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() =>
          caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("/index.html"))
        )
    );
    return;
  }

  // Other assets: cache-first, then network (and cache the result).
  e.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
