// VISUAL FIX 6.3.1
require("dotenv").config();

const { searchProvider } = require("./imageProviders");

const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

// UNLIVED VISUAL ENGINE 6.3

const PROVIDERS = [
  "pixabay",
  "unsplash",
  "openverse",
  "wikimedia"
];

const CACHE_TTL = 24 * 60 * 60 * 1000;
const MAX_CACHE_SIZE = 300;
const MAX_UNSPLASH_REQUESTS = 20;
const CONCURRENCY = 4;
const PROVIDER_CONCURRENCY = 2;
const MAX_QUERIES = 3;

const cache = new Map();
const pending = new Map();

let unsplashRequests = [];
let activeRequests = 0;

const waitingRequests = [];

function asArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) {
    return [value];
  }
  return [];
}

function clean(value) {
  return String(value || "")
    .replace(/<[^>]*>/g, " ")
    .trim();
}

function normalize(value) {
  return clean(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .split(" ")
    .filter(Boolean)
    .join(" ");
}

const STOP_WORDS = new Set([
  "a", "an", "the", "of", "in", "at",
  "on", "with", "and", "for", "from",
  "during", "beautiful", "realistic",
  "cinematic", "atmospheric", "personal",
  "photograph", "photo", "image",
  "picture", "scene", "view", "life"
]);

function words(value) {
  return [...new Set(
    normalize(value)
      .split(" ")
      .filter(word =>
        word.length > 1 &&
        !STOP_WORDS.has(word)
      )
  )];
}

function stem(word) {
  if (word.length > 4 && word.endsWith("ies")) {
    return word.slice(0, -3) + "y";
  }

  if (word.length > 3 && word.endsWith("s")) {
    return word.slice(0, -1);
  }

  return word;
}

function hasWord(text, word) {
  return words(text).some(
    token => stem(token) === stem(word)
  );
}

function hasPhrase(text, phrase) {
  const tokens = words(phrase);

  return tokens.length > 0 &&
    tokens.every(word => hasWord(text, word));
}

function validImage(image) {
  return typeof image === "string" &&
    (
      image.startsWith("https://") || image.startsWith("http://localhost:") ||
      image.startsWith("/photos/") ||
      image.startsWith("/demo-photos/")
    ) &&
    !image.includes("photo-unavailable");
}

// ========================================
// SEARCH QUERIES
// ========================================

function buildQueries(item) {
  const subject = clean(item.imageSubject);

  const required = asArray(item.imageRequired)
    .map(clean)
    .filter(Boolean);

  const primary = clean(
    item.imageQuery ||
    subject ||
    item.name ||
    item.title ||
    item.caption
  );

  const alternatives = asArray(
    item.imageAlternatives
  ).map(clean);

  const essential = required.join(" ");

  const candidates = [
    primary,
    ...alternatives,
    subject,
    essential,
    words(primary).slice(0, 3).join(" "),
    words(primary).slice(0, 2).join(" ")
  ];

  const unique = [];

  for (const candidate of candidates) {
    if (!candidate || !words(candidate).length) {
      continue;
    }

    if (
      !unique.some(
        q => normalize(q) === normalize(candidate)
      )
    ) {
      unique.push(candidate.slice(0, 100));
    }
  }

  const safeQueries = unique.filter(query =>
    required.every(term =>
      words(term).every(word =>
        hasWord(query, word)
      )
    )
  );

  return [
    ...new Set([
      ...safeQueries,
      essential,
      ...unique
    ].filter(Boolean))
  ].slice(0, MAX_QUERIES);
}

// ========================================
// GLOBAL REQUEST LIMIT
// ========================================

async function limitedRequest(worker) {
  if (activeRequests >= PROVIDER_CONCURRENCY) {
    await new Promise(resolve => {
      waitingRequests.push(resolve);
    });
  } else {
    activeRequests++;
  }

  try {
    return await worker();
  } finally {
    const next = waitingRequests.shift();

    if (next) {
      next();
    } else {
      activeRequests--;
    }
  }
}

function reserveUnsplashRequest() {
  const hourAgo = Date.now() - 3600000;

  unsplashRequests = unsplashRequests.filter(
    time => time > hourAgo
  );

  if (
    unsplashRequests.length >= MAX_UNSPLASH_REQUESTS
  ) {
    return false;
  }

  unsplashRequests.push(Date.now());

  return true;
}

// ========================================
// PROVIDER CACHE
// ========================================

async function cachedSearch(provider, query) {
  const key = provider + ":" + normalize(query);

  const stored = cache.get(key);

  if (
    provider !== "unsplash" &&
    stored &&
    Date.now() - stored.time < CACHE_TTL
  ) {
    return stored.results;
  }

  if (pending.has(key)) {
    return pending.get(key);
  }

  const task = limitedRequest(async () => {
    if (
      provider === "unsplash" &&
      !reserveUnsplashRequest()
    ) {
      return [];
    }

    try {
      const results = asArray(
        await searchProvider(provider, query)
      );

      if (provider !== "unsplash" && results.length) {
        if (cache.size >= MAX_CACHE_SIZE) {
          cache.delete(cache.keys().next().value);
        }

        cache.set(key, {
          time: Date.now(),
          results
        });
      }

      return results;

    } catch (error) {
      console.warn(
        "[Visual]", provider, error.message
      );

      return [];
    }
  });

  pending.set(key, task);

  try {
    return await task;
  } finally {
    pending.delete(key);
  }
}

// ========================================
// VISUAL CONTEXT FILTER
// ========================================

const RESTRICTED_CONTEXTS = [
  [
    "military", "soldier", "army",
    "troops", "warfare", "rifle",
    "weapon", "military parade"
  ],
  [
    "political rally",
    "political campaign",
    "politician"
  ],
  [
    "historical archive",
    "archival photograph",
    "historic photograph",
    "19th century"
  ],
  [
    "illustration", "infographic",
    "vector graphic", "clipart",
    "cartoon"
  ]
];

function passesContext(photo, item, query) {
  const description = clean(photo.description);

  const context = [
    item.title,
    item.name,
    item.caption,
    item.imageQuery,
    item.imageSubject,
    ...asArray(item.imageRequired),
    query
  ].filter(Boolean).join(" ");

  for (const group of RESTRICTED_CONTEXTS) {
    const found = group.some(
      term => hasPhrase(description, term)
    );

    const requested = group.some(
      term => hasPhrase(context, term)
    );

    if (found && !requested) {
      return false;
    }
  }

  for (const term of asArray(item.imageAvoid)) {
    if (hasPhrase(description, term)) {
      return false;
    }
  }

  return true;
}

// ========================================
// RELEVANCE SCORING
// ========================================

function scorePhoto(photo, item, query, role) {
  if (!validImage(photo.image)) {
    return -Infinity;
  }

  if (!passesContext(photo, item, query)) {
    return -Infinity;
  }

  const description = clean(photo.description);

  if (!description) {
    return -Infinity;
  }

  const required = asArray(item.imageRequired)
    .flatMap(term => words(term));

  const subject = words(item.imageSubject);

  const original = words(
    item.imageQuery ||
    item.imageSubject ||
    query
  );

  const current = words(query);

  const essential = required.length
    ? required
    : subject.length
      ? subject
      : original;

  const matches = tokens =>
    tokens.filter(
      word => hasWord(description, word)
    ).length;

  const essentialMatches = matches(essential);
  const originalMatches = matches(original);
  const currentMatches = matches(current);

  if (!essentialMatches || !currentMatches) {
    return -Infinity;
  }

  const essentialRatio =
    essentialMatches / Math.max(1, essential.length);

  const originalRatio =
    originalMatches / Math.max(1, original.length);

  const queryRatio =
    currentMatches / Math.max(1, current.length);

  // CORE_QUALITY_80
  // Never accept only half of an essential object.
  if (
    required.length &&
    essentialRatio < 1
  ) {
    return -Infinity;
  }

  if (
    !required.length &&
    essentialRatio < 0.75
  ) {
    return -Infinity;
  }

  if (
    original.length >= 3 &&
    originalMatches < 2 &&
    essentialRatio < 0.8
  ) {
    return -Infinity;
  }

  let score =
    essentialRatio * 35 +
    originalRatio * 35 +
    queryRatio * 30;

  const width = Number(photo.width) || 0;
  const height = Number(photo.height) || 0;

  if (
    width &&
    height &&
    Math.min(width, height) < 300
  ) {
    return -Infinity;
  }

  if (width >= 1000) {
    score += 5;
  }

  if (
    role === "cover" &&
    width &&
    height &&
    width / height >= 0.8
  ) {
    score += 5;
  }

  return score;
}

// ========================================
// DUPLICATE PREVENTION
// ========================================

function photoKeys(photo) {
  const keys = [];

  if (photo.id) keys.push(String(photo.id));

  for (const value of [
    photo.image,
    photo.sourceUrl
  ]) {
    try {
      const url = new URL(value);

      keys.push(url.hostname + url.pathname);
    } catch {
      if (value) keys.push(String(value));
    }
  }

  return keys;
}

function isUsed(photo, used) {
  return photoKeys(photo).some(
    key => used.has(key)
  );
}

function markUsed(photo, used) {
  photoKeys(photo).forEach(
    key => used.add(key)
  );
}

// ========================================
// PARALLEL PHOTO SEARCH
// ========================================

async function findPhoto(
  item,
  role = "gallery",
  used = new Set()
) {
  const queries = buildQueries(item)
    .slice(0, MAX_QUERIES);
  const candidates = [];

  for (const query of queries) {
    const batches = await Promise.all(
      PROVIDERS.map(
        provider => cachedSearch(provider, query)
      )
    );

    for (const batch of batches) {
      for (const photo of batch) {
        if (isUsed(photo, used)) continue;

        const score = scorePhoto(
          photo,
          item,
          query,
          role
        );

        if (score >= 65) {
          candidates.push({
            ...photo,
            score,
            matchedQuery: query
          });
        }
      }
    }

    candidates.sort(
      (a, b) => b.score - a.score
    );

    const best = candidates.find(
      photo => !isUsed(photo, used)
    );

    if (best && best.score >= 85) {
      markUsed(best, used);
      return best;
    }
  }

  const best = candidates.find(
    photo => !isUsed(photo, used)
  );

  if (best) {
    markUsed(best, used);
    return best;
  }

  console.log(
    "[No visual match]",
    role,
    item.title || item.name,
    queries
  );

  return null;
}

// ========================================
// PHOTO DELIVERY AND ATTRIBUTION
// ========================================

async function trackUnsplash(photo) {
  if (
    photo.source !== "Unsplash" ||
    !photo.downloadLocation
  ) return;

  try {
    const url = new URL(photo.downloadLocation);

    if (
      url.protocol !== "https:" ||
      url.hostname !== "api.unsplash.com"
    ) return;

    await fetch(url, {
      headers: {
        Authorization:
          "Client-ID " + process.env.UNSPLASH_ACCESS_KEY
      },
      signal: AbortSignal.timeout(5000)
    });

  } catch (error) {
    console.warn(
      "[Unsplash tracking]",
      error.message
    );
  }
}

async function storePixabayPhoto(photo) {
  const url = new URL(photo.image);

  if (
    url.protocol !== "https:" ||
    !(
      url.hostname === "pixabay.com" ||
      url.hostname.endsWith(".pixabay.com")
    )
  ) {
    throw new Error("Unexpected Pixabay image host");
  }

  const folder = path.join(__dirname, "photo-cache");

  await fs.mkdir(folder, { recursive: true });

  const filename = crypto
    .createHash("sha256")
    .update(photo.image)
    .digest("hex")
    .slice(0, 24);

  const response = await fetch(url, {
    signal: AbortSignal.timeout(8000),
    redirect: "error"
  });

  if (!response.ok) {
    throw new Error(
      "Image download failed: HTTP " + response.status
    );
  }

  const mime = response.headers.get("content-type") || "";

  const extension =
    mime.includes("image/jpeg") ? ".jpg" :
    mime.includes("image/png") ? ".png" :
    mime.includes("image/webp") ? ".webp" :
    null;

  if (!extension) {
    throw new Error("Unsupported image format");
  }

  const maxBytes = 10 * 1024 * 1024;

  const declaredSize = Number(
    response.headers.get("content-length")
  );

  if (declaredSize > maxBytes) {
    throw new Error("Image too large");
  }

  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;

  while (true) {
    const { done, value } = await reader.read();

    if (done) break;

    size += value.byteLength;

    if (size > maxBytes) {
      await reader.cancel();
      throw new Error("Image too large");
    }

    chunks.push(Buffer.from(value));
  }

  const file = filename + extension;

  await fs.writeFile(
    path.join(folder, file),
    Buffer.concat(chunks)
  );

  return "/photos/" + file;
}

function attachPhoto(item, photo, image) {
  return {
    ...item,

    image,

    imageSource: {
      provider: photo.source,
      author: photo.author,
      authorUrl: photo.authorUrl,
      sourceUrl: photo.sourceUrl,
      license: photo.license,
      licenseUrl: photo.licenseUrl,
      originalProvider: photo.originalProvider
    },

    imageSearchScore: photo.score,
    imageMatchedQuery: photo.matchedQuery
  };
}


// UNLIVED 9.1 — Photo discovery batches

async function discoverPhotoBatch(
  query,
  role = "gallery",
  used = new Set(),
  limit = 3
) {
  const normalizedQuery = String(query || "")
    .trim()
    .replace(/\s+/g, " ");

  if (!normalizedQuery) return [];

  const results = [];

  const providers = role === "place"
    ? ["wikimedia", "pixabay", "openverse", "unsplash"]
    : ["pixabay", "openverse", "unsplash", "wikimedia"];

  for (const provider of providers) {
    if (results.length >= limit) break;

    const candidates = await cachedSearch(
      provider,
      normalizedQuery
    );

    for (const photo of candidates) {
      if (results.length >= limit) break;
      if (!validImage(photo.image)) continue;
      if (isUsed(photo, used)) continue;

      const width = Number(photo.width) || 0;
      const height = Number(photo.height) || 0;

      if (
        width &&
        height &&
        Math.min(width, height) < 300
      ) continue;

      // The visual inspection stage decides
      // what is actually shown in the photo.
      // Do not require an exact metadata match.

      markUsed(photo, used);

      try {
        let image = photo.image;

        if (photo.source === "Pixabay") {
          const localPath =
            await storePixabayPhoto(photo);

          image =
            (
      process.env.RENDER_EXTERNAL_URL ||
      ("http://localhost:" + (process.env.PORT || 3001))
    ).replace(/\/$/, "") + localPath;
        }

        if (photo.source === "Unsplash") {
          await trackUnsplash(photo);
        }

        results.push(
          attachPhoto(
            {},
            {
              ...photo,
              score: 0,
              matchedQuery: normalizedQuery
            },
            image
          )
        );

      } catch (error) {
        console.warn(
          "[Discovery 9.1]",
          error.message
        );
      }
    }
  }

  console.log(
    "[Discovery 9.1]",
    role,
    normalizedQuery,
    results.length
  );

  return results;
}

async function enrichItem(
  item,
  role = "gallery",
  used = new Set()
) {
  if (!item) return item;

  if (
    typeof item.image === "string" &&
    item.image.startsWith("/demo-photos/")
  ) {
    return item;
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    const photo = await findPhoto(
      item,
      role,
      used
    );

    if (!photo) break;

    try {
      let image = photo.image;

      if (photo.source === "Pixabay") {
        const localPath = await storePixabayPhoto(photo);

        image =
          (
      process.env.RENDER_EXTERNAL_URL ||
      ("http://localhost:" + (process.env.PORT || 3001))
    ).replace(/\/$/, "") + localPath;
      }

      if (photo.source === "Unsplash") {
        await trackUnsplash(photo);
      }

      console.log(
        "[Visual match]",
        role,
        photo.source,
        Math.round(photo.score),
        photo.matchedQuery
      );

      return attachPhoto(item, photo, image);

    } catch (error) {
      console.warn(
        "[Visual retry]",
        photo.source,
        error.message
      );
    }
  }

  return {
    ...item,
    image: "",
    imageSource: null
  };
}

// ========================================
// ARCHIVE ENRICHMENT
// ========================================

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);

  let next = 0;

  async function run() {
    while (next < items.length) {
      const index = next++;

      results[index] = await worker(
        items[index],
        index
      );
    }
  }

  await Promise.all(
    Array.from(
      {
        length: Math.min(limit, items.length)
      },
      run
    )
  );

  return results;
}

async function enrichLife(life, used) {
  const archive = {
    ...life.archive
  };

  const futurePackage = archive.futurePackage
    ? {
        ...archive.futurePackage,
        objects: [...asArray(
          archive.futurePackage.objects
        )],
        polaroids: [...asArray(
          archive.futurePackage.polaroids
        )]
      }
    : null;

  archive.gallery = [...asArray(archive.gallery)];
  archive.places = [...asArray(archive.places)];
  archive.day = [...asArray(archive.day)];

  let cover = { ...life };

  const jobs = [
    async () => {
      cover = await enrichItem(
        life,
        "cover",
        used
      );
    }
  ];

  function addJobs(items, role, filter) {
    items.forEach((item, index) => {
      if (filter && !filter(item)) return;

      jobs.push(async () => {
        items[index] = await enrichItem(
          item,
          role,
          used
        );
      });
    });
  }

  addJobs(archive.gallery, "gallery");
  addJobs(archive.day, "day");
  addJobs(archive.places, "place");

  if (futurePackage) {
    addJobs(
      futurePackage.objects,
      "physical",
      item =>
        ["physical", "polaroid"].includes(
          String(item.kind || "").toLowerCase()
        )
    );

    addJobs(
      futurePackage.polaroids,
      "gallery"
    );
  }

  console.log(
    "[Visual] Searching",
    jobs.length,
    "images for",
    life.title
  );

  await mapLimit(
    jobs,
    CONCURRENCY,
    job => job()
  );

  if (futurePackage) {
    archive.futurePackage = futurePackage;
  }

  if (!validImage(cover.image)) {
    const fallback =
      archive.gallery.find(
        item => validImage(item.image)
      ) ||
      archive.places.find(
        item => validImage(item.image)
      );

    if (fallback) {
      cover = {
        ...cover,
        image: fallback.image,
        imageSource: fallback.imageSource
      };
    }
  }

  return {
    ...cover,
    archive
  };
}

async function enrichLives(
  lives,
  used = new Set()
) {
  if (!Array.isArray(lives)) {
    throw new Error("Invalid lives array");
  }

  const started = Date.now();
  const result = [];

  for (const life of lives) {
    result.push(
      await enrichLife(life, used)
    );
  }

  console.log(
    "[Visual Engine 6.3] Finished in",
    ((Date.now() - started) / 1000).toFixed(1),
    "seconds"
  );

  return result;
}

module.exports = {
  enrichLives,
  discoverPhotoBatch,
  enrichItem,
  findPhoto,
  buildQueries,
  scorePhoto
};
