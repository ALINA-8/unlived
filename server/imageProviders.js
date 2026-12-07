require("dotenv").config();

const USER_AGENT =
  "UNLIVED-Hackathon/4.6";

let openverseToken = null;
let tokenExpiresAt = 0;


// API_OPTIMIZATION_91

const blockedUntil = new Map();

const requestHistory = new Map();

const HOURLY_LIMITS = {
  pixabay: 90,
  unsplash: 15,
  openverse: 30,
  wikimedia: 40
};

function reserveProviderRequest(name) {
  const now = Date.now();

  const history = (
    requestHistory.get(name) || []
  ).filter(time => time > now - 3600000);

  if (
    history.length >=
    (HOURLY_LIMITS[name] || 20)
  ) {
    return false;
  }

  history.push(now);
  requestHistory.set(name, history);

  return true;
}


async function request(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(4000)
  });

  if (!response.ok) {
    const error = new Error(
      `HTTP ${response.status}`
    );


    error.status = response.status;

    const retryAfter =
      response.headers.get("retry-after");

    if (retryAfter) {
      const seconds = Number(retryAfter);

      error.retryAfter = Number.isFinite(seconds)
        ? seconds * 1000
        : Math.max(
            0,
            Date.parse(retryAfter) - Date.now()
          );
    }


    throw error;
  }

  return response.json();
}

/* =========================================
   PIXABAY
========================================= */

async function searchPixabay(query) {
  const key = process.env.PIXABAY_API_KEY;

  if (!key) return [];

  const params = new URLSearchParams({
    key,
    q: query.slice(0, 100),
    image_type: "photo",
    safesearch: "true",
    per_page: "12",
    min_width: "640"
  });

  const data = await request(
    `https://pixabay.com/api/?${params}`
  );

  return (data.hits || []).map(item => ({
    id: `pixabay-${item.id}`,
    image: item.webformatURL,
    description: item.tags || "",
    author: item.user,
    authorUrl:
      `https://pixabay.com/users/${item.user}-${item.user_id}/`,
    source: "Pixabay",
    sourceUrl: item.pageURL,
    license: "Pixabay Content License",
    width: item.imageWidth,
    height: item.imageHeight
  }));
}

/* =========================================
   UNSPLASH
========================================= */

async function searchUnsplash(query) {
  const key =
    process.env.UNSPLASH_ACCESS_KEY;

  if (!key) return [];

  const params = new URLSearchParams({
    query,
    per_page: "12",
    content_filter: "high"
  });

  const data = await request(
    `https://api.unsplash.com/search/photos?${params}`,
    {
      headers: {
        Authorization: `Client-ID ${key}`,
        "Accept-Version": "v1"
      }
    }
  );

  return (data.results || []).map(item => ({
    id: `unsplash-${item.id}`,
    image: item.urls?.regular,

    description: [
      item.description,
      item.alt_description,
      ...(item.tags || [])
        .map(tag => tag.title)
    ].filter(Boolean).join(" "),

    author: item.user?.name,

    authorUrl:
      item.user?.links?.html +
      "?utm_source=unlived&utm_medium=referral",

    source: "Unsplash",

    sourceUrl:
      item.links?.html +
      "?utm_source=unlived&utm_medium=referral",

    downloadLocation:
      item.links?.download_location,

    license: "Unsplash License",

    width: item.width,
    height: item.height
  }));
}

/* =========================================
   OPENVERSE AUTHENTICATION
========================================= */

async function getOpenverseToken() {
  const clientId =
    process.env.OPENVERSE_CLIENT_ID;

  const clientSecret =
    process.env.OPENVERSE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return null;
  }

  if (
    openverseToken &&
    Date.now() < tokenExpiresAt
  ) {
    return openverseToken;
  }

  try {
    const body = new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret
    });

    const data = await request(
      "https://api.openverse.org/v1/auth_tokens/token/",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded"
        },

        body
      }
    );

    openverseToken = data.access_token;

    tokenExpiresAt =
      Date.now() +
      Math.max(
        0,
        Number(data.expires_in || 3600) - 60
      ) * 1000;

    return openverseToken;

  } catch {
    console.warn(
      "Openverse authentication unavailable."
    );

    return null;
  }
}

/* =========================================
   OPENVERSE
========================================= */

async function searchOpenverse(query) {
  const token = await getOpenverseToken();

  const params = new URLSearchParams({
    q: query,
    page_size: "12",
    category: "photograph",
    license: "cc0,pdm,by"
  });

  const headers = token
    ? {
        Authorization: `Bearer ${token}`
      }
    : {};

  const data = await request(
    `https://api.openverse.org/v1/images/?${params}`,
    { headers }
  );

  return (data.results || [])
    .filter(item => !item.mature)
    .map(item => ({
      id: `openverse-${item.id}`,

      image: item.thumbnail || item.url,

      description: [
        item.title,
        ...(item.tags || [])
          .map(tag => tag.name)
      ].filter(Boolean).join(" "),

      author: item.creator,

      authorUrl: item.creator_url,

      source: "Openverse",

      originalProvider: item.provider,

      sourceUrl: item.foreign_landing_url,

      license: item.license,

      licenseUrl: item.license_url,

      width: item.width,
      height: item.height
    }));
}

/* =========================================
   WIKIMEDIA COMMONS
========================================= */

function cleanText(value) {
  return String(value || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function searchWikimedia(query) {
  const params = new URLSearchParams({
    action: "query",
    generator: "search",
    gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: "6",
    gsrlimit: "12",
    prop: "imageinfo",
    iiprop: "url|size|mime|extmetadata",
    iiurlwidth: "1000",
    format: "json"
  });

  const data = await request(
    `https://commons.wikimedia.org/w/api.php?${params}`,
    {
      headers: {
        "User-Agent": USER_AGENT
      }
    }
  );

  const pages = Object.values(
    data.query?.pages || {}
  );

  return pages.flatMap(page => {
    const info = page.imageinfo?.[0];

    if (!info) return [];

    const metadata =
      info.extmetadata || {};

    const license =
      metadata.LicenseShortName?.value || "";

    const allowedLicense =
      /^(CC BY \d|CC0|Public domain)/i
        .test(license);

    if (!allowedLicense) return [];

    if (
      !["image/jpeg", "image/png", "image/webp"]
        .includes(info.mime)
    ) {
      return [];
    }

    return [{
      id: `wikimedia-${page.pageid}`,

      image: info.thumburl || info.url,

      description: [
        page.title.replace(/^File:/, ""),
        cleanText(
          metadata.ImageDescription?.value
        )
      ].join(" "),

      author: cleanText(
        metadata.Artist?.value
      ),

      source: "Wikimedia Commons",

      sourceUrl: info.descriptionurl,

      license,

      licenseUrl:
        metadata.LicenseUrl?.value,

      width: info.width,
      height: info.height
    }];
  });
}

/* =========================================
   PROVIDER REGISTRY
========================================= */

const providers = {
  unsplash: searchUnsplash,
  pixabay: searchPixabay,
  openverse: searchOpenverse,
  wikimedia: searchWikimedia
};

async function searchProvider(name, query) {
  const provider = providers[name];

  if (!provider) return [];

  if (
    Date.now() <
    (blockedUntil.get(name) || 0)
  ) {
    return [];
  }

  try {

    if (!reserveProviderRequest(name)) {
      console.warn(
        "[10.12] Internal hourly limit:",
        name
      );
      return [];
    }

    const results = await provider(query);


    const validResults = results.filter(
      item =>
        typeof item.image === "string" &&
        item.image.startsWith("https://")
    );

    console.log(
      `[${name}] ${validResults.length} photos: ${query}`
    );

    return validResults;

  } catch (error) {

    // UNLIVED 10.5 — Provider circuit breaker

    const temporaryFailure =
      error.name === "TimeoutError" ||
      error.name === "AbortError" ||
      error.name === "TypeError" ||
      [500, 502, 503, 504].includes(
        Number(error.status)
      );

    if (temporaryFailure) {
      blockedUntil.set(
        name,
        Date.now() + 3 * 60 * 1000
      );

      console.warn(
        `[${name}] Paused for 3 minutes`
      );
    }

    if (
      error.status === 429 ||
      error.status === 403
    ) {
      blockedUntil.set(
        name,
        Date.now() + Math.max(
          15 * 60 * 1000,
          error.retryAfter || 0
        )
      );
    }

    console.warn(
      `[${name}] unavailable:`,
      error.status || error.name
    );

    return [];
  }
}

module.exports = {
  searchProvider,
  searchPixabay,
  searchUnsplash,
  searchOpenverse,
  searchWikimedia
};