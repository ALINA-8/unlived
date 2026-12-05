
// UNLIVED — Persistent archive photographs

const CACHE = "unlived-archive-photos-v1";

const BACKEND =
  "https://unlived-backend.onrender.com";

let queue = Promise.resolve();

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

function collectPhotos(value, urls) {
  if (typeof value === "string") {
    if (isArchivePhoto(value)) {
      urls.add(value);
    }

    return;
  }

  if (Array.isArray(value)) {
    value.forEach(item =>
      collectPhotos(item, urls)
    );

    return;
  }

  if (value && typeof value === "object") {
    Object.values(value).forEach(item =>
      collectPhotos(item, urls)
    );
  }
}

async function synchronize(sessions) {
  if (
    !("serviceWorker" in navigator) ||
    !("caches" in window)
  ) return;

  await navigator.serviceWorker.register(
    "/archive-photos-sw.js"
  );

  const urls = new Set();

  collectPhotos(sessions, urls);

  const cache = await caches.open(CACHE);

  let saved = 0;
  let failed = 0;

  const pending = [...urls];

  async function download() {
    while (pending.length) {
      const url = pending.shift();

      try {
        if (await cache.match(url)) {
          saved++;
          continue;
        }

        const response = await fetch(url, {
          mode: "cors",
          credentials: "omit",
          cache: "no-store",
          signal: AbortSignal.timeout(20000)
        });

        if (
          !response.ok ||
          !response.headers
            .get("content-type")
            ?.startsWith("image/")
        ) {
          throw new Error("Image unavailable");
        }

        await cache.put(url, response);

        saved++;

      } catch {
        failed++;
      }
    }
  }

  await Promise.all([
    download(),
    download()
  ]);

  for (const request of await cache.keys()) {
    if (!urls.has(request.url)) {
      await cache.delete(request);
    }
  }

  console.info("[UNLIVED Persistent Photos]", {
    total: urls.size,
    saved,
    failed
  });
}

export function syncPersistentPhotos(sessions) {
  queue = queue
    .catch(() => {})
    .then(() => synchronize(sessions))
    .catch(error => {
      console.warn(
        "[UNLIVED Persistent Photos]",
        error.message
      );
    });

  return queue;
}

export async function clearPersistentPhotos() {
  await queue.catch(() => {});

  if ("caches" in window) {
    await caches.delete(CACHE);
  }
}
