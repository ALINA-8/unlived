
// UNLIVED — Persistent archive photographs

const CACHE = "unlived-archive-photos-v1";

const BACKEND =
  "https://unlived-backend.onrender.com";

function isArchivePhoto(value) {
  try {
    const url = new URL(value);

    return (
      url.origin === BACKEND &&
      /^\/photos\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i
        .test(url.pathname)
    );
  } catch {
    return false;
  }
}

self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
  if (
    event.request.method !== "GET" ||
    !isArchivePhoto(event.request.url)
  ) return;

  event.respondWith((async () => {
    try {
      const cache = await caches.open(CACHE);

      const saved = await cache.match(
        event.request.url
      );

      if (saved) return saved;
    } catch (error) {
      console.warn("Photo cache unavailable", error);
    }

    return fetch(event.request);
  })());
});
