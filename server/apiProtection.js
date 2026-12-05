
// UNLIVED 10.3 — API Protection

const clients = new Map();

const FIFTEEN_MINUTES = 15 * 60 * 1000;
const ONE_HOUR = 60 * 60 * 1000;

const MAX_CLIENTS = 10000;

let globalGeneration = {
  count: 0,
  reset: 0
};

function reject(res, reset) {
  const seconds = Math.max(
    1,
    Math.ceil((reset - Date.now()) / 1000)
  );

  res.setHeader("Retry-After", seconds);

  return res.status(429).json({
    success: false,
    error:
      "The archive service is temporarily busy. " +
      "Please try again in a few minutes.",
    retryAfter: seconds
  });
}

function cleanExpired(now) {
  for (const [key, record] of clients) {
    if (record.reset <= now) {
      clients.delete(key);
    }
  }
}

function apiProtection(req, res, next) {
  const route = req.path
    .replace(/\/+$/, "")
    .toLowerCase();

  if (
    route === "/api/test-ai" &&
    process.env.RENDER
  ) {
    return res.status(404).json({
      success: false,
      error: "Not found."
    });
  }

  if (req.method !== "POST") {
    return next();
  }

  const generation = [
    "/api/generate-progressive",
    "/api/generate-lives"
  ].includes(route);

  const analysis =
    route === "/api/analyze-fragments";

  if (!generation && !analysis) {
    return next();
  }

  const now = Date.now();

  cleanExpired(now);

  const ip =
    req.ip ||
    req.socket.remoteAddress ||
    "unknown";

  const category =
    generation ? "generation" : "analysis";

  const key = category + ":" + ip;

  const limit = generation ? 5 : 10;

  let record = clients.get(key);

  if (!record) {
    if (clients.size >= MAX_CLIENTS) {
      return reject(
        res,
        now + FIFTEEN_MINUTES
      );
    }

    record = {
      count: 0,
      reset: now + FIFTEEN_MINUTES
    };
  }

  if (record.count >= limit) {
    return reject(res, record.reset);
  }

  if (generation) {
    if (globalGeneration.reset <= now) {
      globalGeneration = {
        count: 0,
        reset: now + ONE_HOUR
      };
    }

    if (globalGeneration.count >= 30) {
      return reject(
        res,
        globalGeneration.reset
      );
    }

    globalGeneration.count++;
  }

  record.count++;

  clients.set(key, record);

  return next();
}

module.exports = apiProtection;
