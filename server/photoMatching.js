const STOP = new Set([
  "a", "an", "the", "of", "in",
  "on", "at", "with", "and",
  "for", "to", "my", "small",
  "beautiful", "nice", "photo"
]);

const BAD = [
  "advertising",
  "advertisement",
  "mockup",
  "collage",
  "watermark",
  "vector",
  "illustration",
  "render",
  "ai generated",
  "logo"
];

function words(value) {
  return [
    ...new Set(
      (String(value || "")
        .toLowerCase()
        .match(/[a-z0-9]+/g) || [])
        .filter(word => !STOP.has(word))
        .map(word => {
          if (word.endsWith("ies")) {
            return word.slice(0, -3) + "y";
          }

          if (
            word.length > 3 &&
            word.endsWith("s") &&
            !word.endsWith("ss")
          ) {
            return word.slice(0, -1);
          }

          return word;
        })
    )
  ];
}

function coverage(tags, phrase) {
  const required = words(phrase);

  if (!required.length) return 0;

  return required.filter(
    word => tags.includes(word)
  ).length / required.length;
}

function buildQueries(item) {
  const alternatives =
    Array.isArray(item.imageAlternatives)
      ? item.imageAlternatives
      : [];

  const required =
    Array.isArray(item.imageRequired)
      ? item.imageRequired
      : [];

  return [
    ...new Set(
      [
        item.imageQuery,
        ...alternatives,
        required.join(" "),
        item.imageSubject
      ]
        .map(value =>
          String(value || "")
            .trim()
            .slice(0, 100)
        )
        .filter(Boolean)
    )
  ].slice(0, 5);
}

function scorePhoto(photo, item) {
  const tags = words(photo.tags);

  const forbidden = [
    ...BAD,
    ...(Array.isArray(item.imageAvoid)
      ? item.imageAvoid
      : [])
  ];

  if (
    forbidden.some(
      phrase => coverage(tags, phrase) === 1
    )
  ) {
    return -1;
  }

  const required =
    Array.isArray(item.imageRequired)
      ? item.imageRequired.filter(Boolean)
      : [];

  const subject =
    item.imageSubject ||
    required[0] ||
    item.imageQuery;

  const subjectScore = coverage(
    tags,
    subject
  );

  const queryScore = coverage(
    tags,
    item.imageQuery
  );

  const alternativeScore = Math.max(
    0,
    ...(item.imageAlternatives || []).map(
      query => coverage(tags, query)
    )
  );

  const requiredScore = required.length
    ? required.reduce(
        (sum, phrase) =>
          sum + coverage(tags, phrase),
        0
      ) / required.length
    : queryScore;

  const bestQuery = Math.max(
    queryScore,
    alternativeScore
  );

  const strict =
    requiredScore === 1 &&
    bestQuery >= 0.65;

  const relaxed =
    subjectScore === 1 &&
    requiredScore >= 0.5 &&
    bestQuery >= 0.5;

  if (!strict && !relaxed) {
    return -1;
  }

  let score = 75;

  score += subjectScore * 20;
  score += bestQuery * 20;
  score += requiredScore * 15;

  if (strict) score += 20;

  if (photo.width >= 600) {
    score += 5;
  }

  if (photo.height >= 500) {
    score += 3;
  }

  const undesirable = [
    "white background",
    "product photography",
    "isolated",
    "studio shot"
  ];

  for (const phrase of undesirable) {
    if (coverage(tags, phrase) === 1) {
      score -= 12;
    }
  }

  return score;
}

module.exports = {
  buildQueries,
  scorePhoto
};