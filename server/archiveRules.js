const { getArchiveTime } = require("./archiveTime");

const valid = x =>
  typeof x === "string" && x.trim();

function archiveRules(time = getArchiveTime()) {
  return `
All archive dates are in ${time.month} ${time.year}.

My day takes place on ${time.packageDate}.

Generate four independent photographic scenes
with time, caption (max 12 words), imageQuery,
imageSubject, imageRequired, imageAlternatives,
imageAvoid.

Never reuse gallery photographs.

Generate two independent futurePackage.polaroids
with title, date, description and the same
image fields.

Each of five real songs has title, artist,
date, context (max eight words) and a link
to a relevant archive item.

No invented audio URLs.

Keep all existing counts.

Letter 50-80 words, independent of keepsakes,
no advice.
`;
}

function normalizeArchive(a) {
  a.music = (
    Array.isArray(a.music) ? a.music : []
  )
    .filter(s =>
      valid(s?.title) &&
      valid(s.artist) &&
      valid(s.context)
    )
    .slice(0, 5)
    .map((s, i) => ({
      ...s,
      id: i + 1,
      context: s.context
        .trim()
        .split(/\s+/)
        .slice(0, 8)
        .join(" ")
    }));

  a.day = (
    Array.isArray(a.day) ? a.day : []
  )
    .filter(s =>
      valid(s?.caption) &&
      /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time)
    )
    .sort((x, y) =>
      x.time.localeCompare(y.time)
    )
    .slice(0, 4)
    .map((s, i) => ({
      ...s,
      id: i + 1
    }));

  if (a.futurePackage) {
    a.futurePackage.polaroids = (
      Array.isArray(a.futurePackage.polaroids)
        ? a.futurePackage.polaroids
        : []
    )
      .filter(s =>
        valid(s?.title) &&
        valid(s.imageQuery)
      )
      .slice(0, 2)
      .map((s, i) => ({
        ...s,
        id: i + 1
      }));
  }

  return a;
}

module.exports = {
  archiveRules,
  normalizeArchive
};