const base = require("./lifeEngine");

const { getArchiveTime } = require("./archiveTime");

const {
  archiveRules,
  normalizeArchive
} = require("./archiveRules");

function buildPrompt(input) {
  return base.buildPrompt(input) +
    "\n" +
    archiveRules(
      getArchiveTime(input.horizonMonths)
    );
}

function parseLives(text, time) {
  return base.parseLives(text, time).map(l => ({
    ...l,
    archive: normalizeArchive(l.archive)
  }));
}

module.exports = {
  buildPrompt,
  parseLives
};