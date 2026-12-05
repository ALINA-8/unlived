// RELEASE_90

const {
  enrichItem,
  discoverPhotoBatch
} = require("./imageSearch");

const {
  readImage,
  requestJSON
} = require("./photoFirst");

const TARGETS = {
  gallery: 8,
  physical: 2,
  place: 4,
  day: 4,
  cover: 1
};


// DIVERSE_COLLECTION_83

const OBJECT_CATEGORIES = [
  "food and cooking",
  "clothing and accessories",
  "household belongings",
  "personal care",
  "music and entertainment",
  "creative materials",
  "transport and travel",
  "sports and leisure",
  "work equipment",
  "groceries and shopping",
  "nature and outdoor belongings",
  "electronics and everyday technology",
  "books and stationery",
  "family and shared household objects"
];

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

const BATCH_SIZE = 16;

const CONCURRENCY = 2;
const MAX_ROUNDS = 3;

function array(value) {
  return Array.isArray(value) ? value : [];
}

function clean(value, max = 200) {
  return typeof value === "string"
    ? value.trim().slice(0, max)
    : "";
}

async function mapLimit(items, limit, worker) {
  let index = 0;
  const results = new Array(items.length);

  async function run() {
    while (index < items.length) {
      const current = index++;
      results[current] = await worker(
        items[current],
        current
      );
    }
  }

  await Promise.all(
    Array.from(
      {
        length: Math.min(
          limit,
          items.length
        )
      },
      run
    )
  );

  return results;
}

// ==========================================
// 1. GENERAL LIFE CONTEXT ONLY
// ==========================================



async function createVisualPlan(input, direction) {
  const started = Date.now();

  const result = await requestJSON([{
    text: `
Create a photographic discovery plan.

User context: ${JSON.stringify(input)}
Direction: ${direction}

Choose a plausible location and lifestyle.
Respect the requested direction.

Do not generate a story or memories.

Use diverse concrete English search queries
of two to three words.

Gallery: different everyday environments.
For streets, architecture, landmarks and landscapes,
include the actual city or country in the search query.
Generic interiors and personal moments may remain generic.
Avoid unrelated foreign cities.
Physical: two distinct tangible keepsakes.
Use simple searchable names of individual objects.
Avoid complicated arrangements of multiple objects.
Choose objects that could naturally belong to this life.
Places: real locations in the correct city.
Include the city name in geographic search queries.
Day: ordinary activities.
Cover: atmospheric scene in the correct geographic context.

Return JSON:
{
  "context": {
    "location": "city and country",
    "lifestyle": "brief context"
  },
  "queries": {
    "gallery": ["8 different queries"],
    "physical": ["2 different queries"],
    "place": ["4 different location queries"],
    "day": ["4 different activity queries"],
    "cover": ["1 query"]
  }
}
`
  }]);

  const queries = {};

  for (const [role, count] of Object.entries(TARGETS)) {
    queries[role] = array(result.queries?.[role])
      .map(value => clean(value, 100))
      .filter(Boolean)
      .slice(0, count);
  }

  console.log(
    "[PERF] Visual plan:",
    ((Date.now() - started) / 1000).toFixed(1) + "s"
  );

  return {
    context: result.context || {},
    queries
  };
}



async function searchCandidates(jobs, used) {
  const started = Date.now();
  const unique = new Map();

  for (const job of jobs) {
    const query = String(job.query || "").trim();
    if (!query) continue;

    unique.set(
      job.role + ":" + query.toLowerCase(),
      { role: job.role, query }
    );
  }

  const groups = await mapLimit(
    [...unique.values()],
    2,
    async job => {
      try {
        const photos = await discoverPhotoBatch(
          job.query,
          job.role,
          used,
          job.role === "cover" ? 1 : 2
        );

        return photos
          .filter(photo => photo.image)
          .map(photo => ({
            role: job.role,
            query: job.query,
            image: photo.image,
            imageSource: photo.imageSource
          }));
      } catch (error) {
        console.warn(
          "[Discovery 10]",
          error.message
        );

        return [];
      }
    }
  );

  const results = groups.flat();

  console.log(
    "[PERF] Photo search:",
    ((Date.now() - started) / 1000).toFixed(1) + "s",
    "candidates:", results.length
  );

  return results;
}



// FLEXIBLE_VISUAL_101

const sharp101 = require("sharp");

async function compactVisual101(visual) {
  const data = visual?.inlineData?.data;

  if (!data) return visual;

  try {
    const buffer = await sharp101(
      Buffer.from(data, "base64")
    )
      .rotate()
      .resize({
        width: 640,
        height: 640,
        fit: "inside",
        withoutEnlargement: true
      })
      .jpeg({ quality: 78 })
      .toBuffer();

    return {
      inlineData: {
        mimeType: "image/jpeg",
        data: buffer.toString("base64")
      }
    };
  } catch {
    return visual;
  }
}


// FAST_PHOTO_1012

async function inspectCandidates(candidates, context) {
  const strict = candidates.filter(photo =>
    ["gallery", "physical"].includes(photo.role)
  );

  const fast = candidates
    .filter(photo =>
      ["place", "day", "cover"].includes(photo.role)
      && photo.image
    )
    .map(photo => ({
      ...photo,
      subject: photo.query || "Everyday surroundings",
      description: "",
      category: photo.role,
      subjectKey: photo.query,
      sceneKey: photo.query,
      locationCertain: false,
      visualStatus: "search-match",
      relevance: 2
    }));

  console.log(
    "[Fast Photos 10.1.2]",
    "Skipping Gemini for",
    fast.length,
    "secondary photographs"
  );

  const inspected = strict.length
    ? await inspectCandidatesStrict(strict, context)
    : [];

  return [...inspected, ...fast];
}

async function inspectCandidatesStrict(
  candidates,
  context
) {
  const inspectionStarted = Date.now();
  const accepted = [];

  for (
    let start = 0;
    start < candidates.length;
    start += BATCH_SIZE
  ) {
    const batch = candidates.slice(
      start,
      start + BATCH_SIZE
    );

    const loaded = (
      await Promise.all(
        batch.map(async (photo, index) => {
          try {
            const visual = await compactVisual101(
              await readImage(photo.image)
            );

            if (!visual) return null;

            return {
              ...photo,
              key: `candidate-${start + index}`,
              visual
            };
          } catch {
            return null;
          }
        })
      )
    ).filter(Boolean);

    console.log("[Visual reliability]", {
      candidates: batch.length,
      readable: loaded.length,
      failed: batch.length - loaded.length
    });

    if (!loaded.length) continue;

    const parts = [{
      text: `


Inspect the supplied photographs.

Life context:
${JSON.stringify(context)}

Apply DIFFERENT standards according
to each image's role.

GALLERY — FLEXIBLE STANDARD

The gallery is an atmospheric collection,
not documentary evidence of exact events.

Accept almost any genuine photograph
that could plausibly belong to this life.

Ordinary streets, interiors, windows,
food, weather, nature, people, animals,
architecture and everyday details are valid.

A photograph does not need to depict
the occupation, hobby or original search theme.

Approximate relevance is sufficient.

Do not reject an ordinary photograph
because the exact location is uncertain.

Describe what is actually visible.
Never invent an exact location.

Use these relevance levels:

3 = directly relevant
2 = broadly relevant
1 = atmospheric or loosely relevant
0 = clearly unsuitable

Accept gallery photographs with
relevance 1, 2 or 3.

Prefer a fuller gallery over excessive
selectivity.

PHYSICAL — STRICT STANDARD

Accept only a portable personal belonging
that could realistically be kept in a memory box.

Reject landscapes, buildings, streets,
rooms, furniture, vehicles, scenery,
people and photographs of locations.

A photograph of a landscape is NOT
a physical keepsake.

The object must be the main visible subject.
Prefer different categories of objects.


The principal visible subject must
be a clearly identifiable tangible object.

Reject incidental background objects,
animals mistaken for objects,
illustrations and artificial renders.

The actual object determines the
future keepsake, not the search query.

Describe its appearance accurately.

PLACES, DAY AND COVER

Accept plausible illustrative settings.
Do not require an exact event match.

GENERAL

Reject advertisements, memes, prominent
watermarks, unusable images and completely
inappropriate subjects.

Do not reject professional photography.

Keep descriptions short and factual.

Return JSON:
{
  "images": [
    {
      "key": "candidate key",
      "accept": true,
      "relevance": 2,
      "usable": true,
      "subject": "actual visible subject",
      "description": "literal visual description",
      "locationCertain": false,
      "category": "broad semantic category",
      "subjectKey": "normalized main subject",
      "sceneKey": "scene or landmark identifier"
    }
  ]
}

Return one result per image.
Write in English.
`
    }];

    for (const photo of loaded) {
      parts.push({
        text: JSON.stringify({
          key: photo.key,
          role: photo.role,
          searchTheme: photo.query
        })
      });

      parts.push(photo.visual);
    }

    let result;

    try {
      result = await requestJSON(parts);
    } catch (error) {
      console.warn(
        "[Release 9.0] Visual batch unavailable:",
        error.message
      );

      // UNLIVED 10.4 — Gallery fallback
      for (const photo of loaded) {
        if (photo.role !== "gallery") continue;
        if (!photo.image) continue;

        const theme = clean(
          photo.query || "Everyday surroundings"
        );

        accepted.push({
          role: "gallery",
          query: theme,
          image: photo.image,
          imageSource: photo.imageSource,
          subject: theme,
          description: "",
          relevance: 1,
          category: "everyday",
          subjectKey: theme.toLowerCase(),
          sceneKey: theme.toLowerCase(),
          locationCertain: false,
          visualStatus: "search-match"
        });
      }

      console.log(
        "[Visual fallback 10.4]",
        "Gallery fallback activated"
      );

      continue;
    }

    const verdicts = new Map(
      array(result?.images).map(item => [
        item.key,
        item
      ])
    );

    for (const photo of loaded) {
      const verdict = verdicts.get(photo.key);

      if (!clean(verdict?.subject)) continue;

      const flexibleGallery =
        photo.role === "gallery" &&
        verdict.usable === true &&
        Number(verdict.relevance) >= 1;

      if (
        verdict.accept !== true &&
        !flexibleGallery
      ) continue;

      if (photo.role === "physical") {
        const subject = String(
          verdict.subject || ""
        ).toLowerCase();

        const invalid = /landscape|cityscape|skyline|mountain|waterfall|street scene|building|forest|ocean|sunset|sunrise|interior|architecture|scenery|frozen lake|frozen river/i;

        if (invalid.test(subject)) continue;
      }

      accepted.push({
        role: photo.role,
        query: photo.query,
        image: photo.image,
        imageSource: photo.imageSource,
        subject: clean(verdict.subject),
        relevance: Number.isFinite(
          Number(verdict.relevance)
        )
          ? Number(verdict.relevance)
          : 2,
        category: clean(verdict.category, 80).toLowerCase(),
        subjectKey: clean(verdict.subjectKey, 100).toLowerCase(),
        sceneKey: clean(verdict.sceneKey, 150).toLowerCase(),
        description: clean(
          verdict.description,
          500
        ),
        locationCertain:
          verdict.locationCertain === true
      });
    }
  }

  console.log(
    "[PERF] Visual inspection:",
    ((Date.now() - inspectionStarted) / 1000)
      .toFixed(1) + "s"
  );

  return accepted;
}

// ==========================================
// 4. COMPLETE THE PHOTO COLLECTION
// ==========================================


function normalizeKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function categoryFamily(value) {
  const key = normalizeKey(value);

  if (/stationery|notebook|pencil|office suppl|writing|paper/.test(key))
    return "stationery";

  if (/clothing|fashion|garment|textile|apparel/.test(key))
    return "clothing";

  if (/cookware|kitchen utensil|crockery|tableware/.test(key))
    return "cookware";

  if (/food|grocery|groceries|meal|drink|beverage/.test(key))
    return "food";

  if (/music|vinyl|record|instrument|audio/.test(key))
    return "music";

  if (/electronics|technology|computer|digital device/.test(key))
    return "electronics";

  return key;
}

function isSimilarSubject(a, b) {
  const first = normalizeKey(
    a.subjectKey || a.subject
  );

  const second = normalizeKey(
    b.subjectKey || b.subject
  );

  if (!first || !second) return false;

  if (first === second) return true;

  const firstWords = first.split(" ");
  const secondWords = second.split(" ");

  const shared = firstWords.filter(
    word => secondWords.includes(word)
  ).length;

  return shared >= 1 &&
    shared / Math.max(
      firstWords.length,
      secondWords.length
    ) >= 0.8;
}


// PHOTO_REBALANCE_833

function selectDiversePhotos(existing, candidates) {
  const result = [...existing];

  const pool = candidates.filter(photo =>
    photo.image &&
    photo.subject
  );

  for (const [role, target] of Object.entries(TARGETS)) {

    const available = pool.filter(
      photo => photo.role === role
    );

    while (
      result.filter(photo => photo.role === role).length < target
      && available.length
    ) {

      const current = result.filter(
        photo => photo.role === role
      );

      function score(photo) {
        let value = 100;

        const category = categoryFamily(
          photo.category
        );

        const categoryCount = current.filter(item =>
          categoryFamily(item.category) === category
        ).length;

        const subjectCount = current.filter(item =>
          isSimilarSubject(item, photo)
        ).length;

        const sceneCount = current.filter(item =>
          photo.sceneKey &&
          normalizeKey(item.sceneKey) ===
          normalizeKey(photo.sceneKey)
        ).length;

        // Diversity is a preference,
        // not a reason to discard usable images.

        value -= categoryCount *
          (role === "physical" ? 30 : 10);

        value -= subjectCount * 35;
        value -= sceneCount * 40;

        return value;
      }

      available.sort(
        (a, b) => score(b) - score(a)
      );

      const candidate = available.shift();

      // Only exact image duplicates are
      // excluded at this stage.

      if (
        result.some(
          photo => photo.image === candidate.image
        )
      ) continue;

      result.push(candidate);
    }
  }

  return result;
}


const releasePhotoCache = new Map();

const RELEASE_CACHE_TTL = 10 * 60 * 1000;
const RELEASE_CACHE_LIMIT = 4;

function releasePhotoKey(input, direction) {
  return JSON.stringify([input, direction]);
}

function readReleasePhotoCache(key) {
  const entry = releasePhotoCache.get(key);

  if (!entry) return null;

  if (Date.now() - entry.created > RELEASE_CACHE_TTL) {
    releasePhotoCache.delete(key);
    return null;
  }

  return JSON.parse(
    JSON.stringify(entry.collection)
  );
}

function writeReleasePhotoCache(key, collection) {
  while (releasePhotoCache.size >= RELEASE_CACHE_LIMIT) {
    const first = releasePhotoCache.keys().next().value;
    releasePhotoCache.delete(first);
  }

  releasePhotoCache.set(key, {
    created: Date.now(),
    collection: JSON.parse(
      JSON.stringify(collection)
    )
  });
}

function clearReleasePhotoCache(input, direction) {
  releasePhotoCache.delete(
    releasePhotoKey(input, direction)
  );
}

async function collectLifePhotos(

  input,
  direction,
  used = new Set()
) {
  const cacheKey = releasePhotoKey(
    input,
    direction
  );

  const cached = readReleasePhotoCache(cacheKey);

  if (cached) {
    console.log(
      "[Release 9.0] Reusing collected photographs"
    );
    return cached;
  }

  const plan = await createVisualPlan(
    input,
    direction
  );

  let photos = [];

  for (
    let round = 0;
    round < MAX_ROUNDS;
    round++
  ) {
    const jobs = [];

    for (const [role, count] of Object.entries(TARGETS)) {
      const existing = photos.filter(
        photo => photo.role === role
      ).length;

      const missing = count - existing;

      if (round > 0) {
        if (!["gallery", "physical"].includes(role))
          continue;

        if (role === "gallery" && existing >= 6)
          continue;
      }
      const queries = plan.queries[role];

      // Main archive photographs come first.
      // Secondary sections remain functional
      // without a dedicated photograph.

      

      if (missing <= 0 || !queries.length) {
        continue;
      }

      const candidateCount = Math.min(
        queries.length,
        Math.ceil(missing / 1.5) + 1
      );

      for (let i = 0; i < candidateCount; i++) {
        jobs.push({
          role,
          query: queries[
            (i + round) % queries.length
          ]
        });
      }
    }


    if (!jobs.length) break;


    if (round > 0) {
      const fallbackThemes = [
        "quiet residential street",
        "coffee by window",
        "afternoon sunlight",
        "local market",
        "everyday kitchen",
        "evening walk",
        "apartment window",
        "city park",
        "rainy street",
        "trees and sky",
        "morning breakfast",
        "neighborhood cafe"
      ];

      const offset = Math.floor(
        Math.random() * fallbackThemes.length
      );

      const physicalThemes = [
        "personal notebook",
        "keyring keys",
        "ceramic coffee mug",
        "canvas tote bag",
        "paperback book",
        "wristwatch",
        "headphones",
        "fountain pen",
        "wallet",
        "small souvenir"
      ];

      let physicalIndex = 0;

      for (const job of jobs) {
        if (job.role !== "physical") continue;

        job.query = physicalThemes[
          (offset + physicalIndex++) %
          physicalThemes.length
        ];
      }

      let galleryIndex = 0;

      for (const job of jobs) {
        if (job.role !== "gallery") continue;

        job.query = fallbackThemes[
          (offset + galleryIndex++) %
          fallbackThemes.length
        ];
      }
    }

    console.log(
      "[Photo First 8.2] Discovering",
      jobs.length,
      "photographs"
    );

    let candidates = [];
    let inspected = [];

    try {
      candidates = await searchCandidates(
        jobs,
        used
      );

      inspected = await inspectCandidates(
        candidates,
        plan.context
      );

    } catch (error) {
      console.warn(
        "[Release 9.0] Photo round failed:",
        error.message
      );
    }

    const before = photos.length;

    photos = selectDiversePhotos(
      photos,
      inspected
    );

    console.log("[Photo 8.3.3] Round", round + 1, {
      requested: jobs.length,
      found: candidates.length,
      visuallyAccepted: inspected.length,
      added: photos.length - before,
      total: photos.length
    });

    console.log(
      "[Photo First 8.2] Collection:",
      photos.length,
      "accepted photographs"
    );
  }

  photos = photos.map((photo, index) => ({
    ...photo,
    id: `PHOTO_${String(index + 1).padStart(3, "0")}`
  }));

  const report = {};

  for (const role of Object.keys(TARGETS)) {
    report[role] = photos.filter(
      photo => photo.role === role
    ).length;
  }

  console.table(report);

  if (!photos.length) {
    throw new Error(
      "No suitable photographs could be collected."
    );
  }

  const collection = {
    context: plan.context,
    photos
  };

  writeReleasePhotoCache(
    cacheKey,
    collection
  );

  return collection;
}

// ==========================================
// 5. CREATE STORY FROM THE PHOTO INVENTORY
// ==========================================

function photoInventoryPrompt(collection) {
  const inventory = collection.photos.map(
    photo => ({
      id: photo.id,
      role: photo.role,
      visibleSubject: photo.subject,
      verification: photo.visualStatus === "search-match"
        ? "Unverified search theme. Illustrative image only. Do not invent visible details or exact locations."
        : "Visually inspected",
      visibleDescription: photo.description,
      locationCertain: photo.locationCertain
    })
  );

  const counts = {};

  for (const role of Object.keys(TARGETS)) {
    counts[role] = inventory.filter(
      photo => photo.role === role
    ).length;
  }

  return `
=========================================
FINAL PHOTO FIRST CONTRACT — 8.2
=========================================

This instruction overrides all earlier
photographic search and description rules.

The photographs have ALREADY been found
and visually inspected.

Do not invent new photographic subjects.

GENERAL CONTEXT:
${JSON.stringify(collection.context)}

ACTUAL PHOTO INVENTORY:
${JSON.stringify(inventory)}

AVAILABLE COUNTS:
${JSON.stringify(counts)}

Build the fictional archive around
these existing photographs.

For each photographic item,
write the corresponding inventory ID
into its imageQuery field.

Example:
"imageQuery": "PHOTO_003"

This ID is a reference, NOT a search query.

Do not put URLs into image fields.

Use every available gallery photograph
exactly once in archive.gallery.

For each available physical photograph,
create a physical object in the package.


The visibleSubject is authoritative.

Never replace the dominant visible
subject with a secondary object.

Do not invent a different object
because it would make a better story.

Use every accepted physical photograph
to create one corresponding keepsake.

Use every accepted gallery photograph.

Do not merge independent photo references.

Keep photo reference IDs unchanged.

Its title must identify the actual
visible object.

Its content and meaning may tell a
fictional personal story about that object.

The story must not contradict
the visible photograph.

Keep documentary artifacts such as
receipts, tickets and schedules.

Use place photographs for places.
If the location is uncertain,
do not claim the image depicts an
exact identifiable geographic location.

Use day photographs for activities
consistent with the visible subject.

Use the cover photograph for the
scenario imageQuery.

If there is no suitable cover,
reuse one gallery photograph as cover.

Do not use the same photograph for
multiple independent memories.

Do not create photographic placeholders
for unavailable inventory items.

Preserve all non-photographic archive
requirements, including messages,
notes, calendar, finances and relationships.

Write messages, notes and calendar events
AFTER considering the actual photographs
and physical objects.

Connect some physical objects to
natural, specific digital memories.

One meaningful link is enough.
Some objects may have no links.

Write the final letter after constructing
the complete archive.

The user determines the life direction.
The photographs determine the visual
details of that life.

All content must be in English.


MANDATORY ARCHIVE STRUCTURE — 8.2.1

Photographic inventory and archive structure
are independent requirements.

Never omit archive.places.

Always generate at least 4 places relevant
to the selected location and lifestyle.

Each place must contain:
- id
- name
- detail
- imageQuery
- image

When no suitable photograph is available,
use an empty imageQuery and empty image.

Missing photographs must NEVER cause
missing places, calendar events, notes,
messages or daily activities.

Preserve all non-photographic item counts.
Use exactly five package objects.
Use two physical objects when two suitable
physical photographs are available.
Use documentary objects for remaining slots.

Only photographic descriptions and physical
objects depend on the photo inventory.

Do not invent photograph references.

The archive must remain structurally valid
even when the photo inventory is incomplete.

Return the original required JSON schema.
`;
}

// ==========================================
// 6. ATTACH THE ORIGINAL PHOTOGRAPHS
// ==========================================


function bindCollection(life, collection, rawLife) {
  const result = bindCollectionOriginal1012(
    life,
    collection,
    rawLife
  );

  const archive = result?.archive;

  if (!archive) return result;

  const photos = Array.isArray(collection?.photos)
    ? collection.photos.filter(p => p.image)
    : [];

  const gallery = photos.filter(
    p => p.role === "gallery"
  );

  function fill(items, role) {
    if (!Array.isArray(items)) return;

    const preferred = photos.filter(
      p => p.role === role
    );

    const pool = [
      ...preferred,
      ...gallery
    ];

    const used = new Set(
      items.map(item => item.image).filter(Boolean)
    );

    for (const item of items) {
      if (
        item.image &&
        !item.image.includes("photo-unavailable")
      ) continue;

      const photo = pool.find(
        p => !used.has(p.image)
      ) || pool[0];

      if (!photo) continue;

      item.image = photo.image;
      item.imageSource = photo.imageSource;
      item.visualStatus = "illustrative";
      item.locationCertain = false;

      used.add(photo.image);
    }
  }

  fill(archive.places, "place");
  fill(archive.day, "day");

  console.log("[Fast Photos 10.1.2]", {
    places: archive.places?.filter(
      p => p.image
    ).length || 0,

    day: archive.day?.filter(
      p => p.image
    ).length || 0
  });

  return result;
}

function bindCollectionOriginal1012(
  life,
  collection,
  rawLife
) {
  const photos = new Map(
    collection.photos.map(photo => [
      photo.id,
      photo
    ])
  );

  const used = new Set();

  function bind(
    item,
    rawItem,
    role,
    allowReuse = false
  ) {
    if (!item) return false;

    const reference =
      rawItem?.imageQuery ||
      item.imageQuery ||
      "";

    const photo = photos.get(
      String(reference).trim()
    );

    item.image = "";
    delete item.imageSource;

    if (!photo) return false;

    if (
      role !== "cover" &&
      photo.role !== role
    ) return false;

    if (
      !allowReuse &&
      used.has(photo.id)
    ) return false;

    item.image = photo.image;
    item.imageSource = photo.imageSource;
    if (role === "physical") {
      const actualSubject = String(
        photo.subject || ""
      ).trim();

      if (actualSubject) {
        item.title =
          actualSubject.charAt(0).toUpperCase() +
          actualSubject.slice(1);
      }
    }

    item.visualSubject = photo.subject;
    item.visualDescription = photo.description;
    item.visualStatus = "analyzed";
    item.photoReference = photo.id;

    if (!allowReuse) {
      used.add(photo.id);
    }

    return true;
  }

  const archive = life.archive;
  const rawArchive = rawLife?.archive || {};

  function bindList(items, originals, role) {
    array(items).forEach((item, index) => {
      bind(
        item,
        array(originals)[index],
        role
      );
    });
  }

  bindList(
    archive.gallery,
    rawArchive.gallery,
    "gallery"
  );

  bindList(
    archive.places,
    rawArchive.places,
    "place"
  );

  bindList(
    archive.day,
    rawArchive.day,
    "day"
  );

  array(archive.futurePackage?.objects)
    .forEach((item, index) => {
      if (
        ["physical", "polaroid"].includes(
          String(item.kind).toLowerCase()
        )
      ) {
        bind(
          item,
          array(
            rawArchive.futurePackage?.objects
          )[index],
          "physical"
        );
      }
    });

  bindList(
    archive.futurePackage?.polaroids,
    rawArchive.futurePackage?.polaroids,
    "gallery"
  );


  // Recover accepted gallery photographs
  // omitted by the story generator.

  if (!Array.isArray(archive.gallery)) {
    archive.gallery = [];
  }

  for (const photo of collection.photos) {
    if (
      photo.role !== "gallery" ||
      archive.gallery.some(
        item => item.image === photo.image
      )
    ) continue;

    const numericIds = archive.gallery
      .map(item => Number(item.id))
      .filter(Number.isFinite);

    const nextId = Math.max(
      0,
      ...numericIds
    ) + 1;

    archive.gallery.push({
      id: nextId,
      title: photo.subject,
      description: photo.description,
      date: archive.date,
      image: photo.image,
      imageSource: photo.imageSource,
      imageQuery: photo.id,
      visualSubject: photo.subject,
      visualDescription: photo.description,
      visualStatus: "analyzed",
      photoReference: photo.id
    });

    used.add(photo.id);
  }


  // Recover visually inspected keepsakes
  // omitted by the text generator.

  if (!archive.futurePackage) {
    archive.futurePackage = {
      title: "From another everyday life",
      date: archive.date,
      letter: "",
      objects: [],
      polaroids: []
    };
  }

  if (!Array.isArray(archive.futurePackage.objects)) {
    archive.futurePackage.objects = [];
  }

  const objects = archive.futurePackage.objects;

  for (const photo of collection.photos) {
    if (
      photo.role !== "physical" ||
      used.has(photo.id)
    ) continue;

    const existing = objects.find(item =>
      String(item.kind).toLowerCase() === "physical" &&
      !item.image &&
      String(item.imageQuery || "") === photo.id
    );

    if (existing) {
      existing.image = photo.image;
      existing.imageSource = photo.imageSource;
      existing.title = photo.subject;
      existing.visualSubject = photo.subject;
      existing.visualDescription = photo.description;
      existing.photoReference = photo.id;
      existing.visualStatus = "analyzed";

      used.add(photo.id);
      continue;
    }

    const count = objects.filter(item =>
      String(item.kind).toLowerCase() === "physical" &&
      item.image
    ).length;

    if (count >= TARGETS.physical) break;

    const ids = objects
      .map(item => Number(item.id))
      .filter(Number.isFinite);

    objects.push({
      id: Math.max(0, ...ids) + 1,
      kind: "physical",
      title: photo.subject,
      date: archive.date,
      content: photo.description,
      meaning: "",
      image: photo.image,
      imageSource: photo.imageSource,
      imageQuery: photo.id,
      photoReference: photo.id,
      visualSubject: photo.subject,
      visualDescription: photo.description,
      visualStatus: "analyzed",
      links: []
    });

    used.add(photo.id);
  }

  bind(life, rawLife, "cover", true);


  if (!life.image) {
    const fallback = array(
      archive.gallery
    ).find(item => item.image);

    if (fallback) {
      life.image = fallback.image;
      life.imageSource = fallback.imageSource;
    }
  }

  archive.gallery = array(
    archive.gallery
  ).filter(item => item.image);

  life.photoFirstVersion = "8.2";

  life.visualReport = {
    collected: collection.photos.length,
    attached: used.size,
    gallery: array(archive.gallery)
      .filter(item => item.image).length,
    physical: array(
      archive.futurePackage?.objects
    ).filter(item => item.image).length
  };

  console.log(
    "[Photo First 8.2] Final archive",
    life.visualReport
  );

  life.visualReport.complete =
    life.visualReport.gallery >= 6 &&
    life.visualReport.physical >= 2;

  console.log(
    "[Archive completeness]",
    life.visualReport
  );

  return life;
}

module.exports = {
  collectLifePhotos,
  clearReleasePhotoCache,
  photoInventoryPrompt,
  bindCollection
};
