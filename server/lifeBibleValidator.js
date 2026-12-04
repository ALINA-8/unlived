const {
  inspectLifeBible
} = require("./lifeBible");

const TABS = [
  "gallery",
  "messages",
  "notes",
  "calendar",
  "places",
  "day"
];

const ALIASES = {
  photo: "gallery",
  photos: "gallery",
  message: "messages",
  chat: "messages",
  note: "notes",
  event: "calendar",
  place: "places",
  timeline: "day"
};

function normalizeTab(tab) {
  const value = String(tab || "")
    .trim()
    .toLowerCase();

  return ALIASES[value] || value;
}

function hasId(value) {
  return (
    value !== undefined &&
    value !== null &&
    String(value).trim() !== ""
  );
}

function validateLifeBible(life, rawLife) {
  if (!life?.archive) return life;

  const archive = life.archive;

  // Preserve the original Life Bible.
  if (rawLife?.archive?.lifeBible) {
    archive.lifeBible =
      rawLife.archive.lifeBible;
  }

  const inspection = inspectLifeBible(life);
  const warnings = [...inspection.warnings];

  const bible = archive.lifeBible;
  const indexes = new Map();

  let validLinks = 0;
  let removedLinks = 0;
  let linkedObjects = 0;

  // Index all digital artifacts.
  for (const tab of TABS) {
    const items = Array.isArray(archive[tab])
      ? archive[tab]
      : [];

    const ids = new Set();

    for (const item of items) {
      if (!hasId(item?.id)) {
        warnings.push(
          `${tab}: missing artifact ID`
        );
        continue;
      }

      const id = String(item.id);

      if (ids.has(id)) {
        warnings.push(
          `${tab}: duplicate ID ${id}`
        );
      }

      ids.add(id);
    }

    indexes.set(tab, ids);
  }

  // Inspect the internal chronology.
  if (Array.isArray(bible?.chronology)) {
    const eventIds = new Set();

    for (const event of bible.chronology) {
      if (!hasId(event?.id)) {
        warnings.push(
          "Chronology event without ID"
        );
        continue;
      }

      const id = String(event.id);

      if (eventIds.has(id)) {
        warnings.push(
          `Duplicate chronology event: ${id}`
        );
      }

      eventIds.add(id);
    }
  }

  // Inspect character identities.
  if (Array.isArray(bible?.relationships)) {
    const personIds = new Set();

    for (const person of bible.relationships) {
      if (!hasId(person?.id)) {
        warnings.push(
          "Relationship without person ID"
        );
        continue;
      }

      const id = String(person.id);

      if (personIds.has(id)) {
        warnings.push(
          `Duplicate person: ${id}`
        );
      }

      personIds.add(id);
    }
  }

  // Check financial field types.
  const finances = bible?.finances;

  if (finances) {
    for (const field of [
      "monthlyIncome",
      "availableSavings"
    ]) {
      if (
        typeof finances[field] !== "number" ||
        !Number.isFinite(finances[field])
      ) {
        warnings.push(
          `Invalid financial field: ${field}`
        );
      }
    }

    if (!finances.currency) {
      warnings.push("Missing currency");
    }
  }

  // Validate physical-to-digital links.
  const objects = Array.isArray(
    archive.futurePackage?.objects
  )
    ? archive.futurePackage.objects
    : [];

  for (const object of objects) {
    const links = Array.isArray(object.links)
      ? object.links
      : [];

    const seen = new Set();
    const cleanLinks = [];

    for (const link of links) {
      const tab = normalizeTab(link?.tab);

      if (!hasId(link?.id)) {
        removedLinks++;
        continue;
      }

      const id = String(link.id);
      const key = `${tab}:${id}`;

      const exists =
        indexes.has(tab) &&
        indexes.get(tab).has(id);

      if (!exists || seen.has(key)) {
        removedLinks++;

        warnings.push(
          `Invalid or duplicate link: ` +
          `${object.title || "Object"} → ${key}`
        );

        continue;
      }

      seen.add(key);

      cleanLinks.push({
        ...link,
        tab
      });

      validLinks++;
    }

    object.links = cleanLinks;

    if (cleanLinks.length > 0) {
      linkedObjects++;
    }
  }

  // Internal diagnostic report.
  const report = {
    life: life.id,
    bibleAvailable: inspection.available,
    people: Array.isArray(bible?.relationships)
      ? bible.relationships.length
      : 0,
    events: Array.isArray(bible?.chronology)
      ? bible.chronology.length
      : 0,
    objects: objects.length,
    linkedObjects,
    validLinks,
    removedLinks,
    warnings: warnings.length
  };

  console.log("");
  console.log(
    `[Life Bible 7.1] ${life.title || life.id}`
  );

  console.table(report);

  if (warnings.length > 0) {
    console.warn(
      "[Life Bible warnings]",
      warnings
    );
  } else {
    console.log(
      "[Life Bible] Structural checks passed"
    );
  }

  return life;
}

module.exports = {
  validateLifeBible
};
