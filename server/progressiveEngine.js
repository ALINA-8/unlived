
const {
  MODELS: GROQ_MODELS,
  generateGroq
} = require("./groqEngine");


const {
  collectLifePhotos,
  clearReleasePhotoCache,
  photoInventoryPrompt,
  bindCollection
} = require("./photoCollection");
const { financialRealityRules, normalizeWallet } = require("./financialReality");

const { visualRealityRules } = require("./visualReality");

const { livingNarrativesRules } = require("./livingNarratives");

const { validateLifeBible } = require("./lifeBibleValidator");

const { lifeBibleRules } = require("./lifeBible");

// EVERYDAY OBJECTS 6.4
const { buildKeepsakeRules } = require("./keepsakeRules");
const {
  artifactRules
} = require("./artifactRules");
require("dotenv").config();

const { GoogleGenAI } = require("@google/genai");
const { jsonrepair } = require("jsonrepair");

const {
  buildPrompt,
  parseLives
} = require("./lifeEngineV34");

const {
  getArchiveTime
} = require("./archiveTime");

const {
  enhancePrompt
} = require("./narrativeRules");

const {
  ensureArchiveConsistency
} = require("./archiveConsistency");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const MODELS = [
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash-lite",
  "gemini-3.5-flash"
];

const LIFE_IDS = ["A", "B", "C"];

const MAX_ATTEMPTS = MODELS.length + GROQ_MODELS.length;

const blockedModels = new Map();

/* =========================================
   DIRECTIONS
========================================= */

// UNLIVED INTENT ENGINE 6.0


// UNLIVED 10.12 — Independent life inputs

function isolateLifeInput1012(input, id) {
  if (
    input.explorationMode !== "decision" ||
    !["A", "B"].includes(id)
  ) {
    return input;
  }

  const selected = String(
    id === "A"
      ? input.firstOption || ""
      : input.secondOption || ""
  ).trim();

  if (!selected) {
    return input;
  }

  const isolated = {
    ...input,

    decision: selected,

    firstOption: selected,

    secondOption: "",

    selectedOption: selected,

    selectedPath: id
  };

  console.log(
    "[10.12] Selected path",
    id,
    selected
  );

  return isolated;
}

function getDirection(input, id) {

  if (input.selectedOption) {
    return `
ASSIGNED PATH ${id}

SELECTED OPTION:
${input.selectedOption}

PERSONAL CONTEXT:
${JSON.stringify(input)}

The selected option is the only future
that may be developed in this archive.

The explicit destination, profession,
lifestyle and other stated constraints
are binding.

If a city is explicitly requested,
use that city, not a substitute.

If a country is explicitly requested,
do not relocate the life elsewhere.

Personal interests may influence ordinary
activities but must not override the
selected option.

Generate one coherent fictional future.

Do not introduce a competing alternative.

Use the same selected location and lifestyle
for photography, relationships, finances,
daily activities and personal memories.

Return the requested JSON.
`;
  }


  const context = JSON.stringify(input);

  const directions = input.explorationMode === "explore"
    ? {
        A: "Develop a future around the person's strongest interests.",
        B: "Combine their interests in a genuinely different but realistic lifestyle.",
        C: "Explore a gradual path that preserves continuity and flexibility."
      }
    : {
        A: "Develop the first explicitly stated option. If missing, infer it from the decision.",
        B: "Develop the second explicitly stated option. If missing, infer it from the decision.",
        C: "Explore what happens if the person makes neither proposed change. Preserve their existing circumstances."
      };

  return `
USER CONTEXT:
${context}

PATH ${id}:
${directions[id]}

INTENT ANALYSIS:

Before generating the archive, silently identify:

- What the person is actually deciding.
- Their current circumstances.
- Their explicit goals and preferences.
- What must change in this particular path.
- What should remain unchanged.
- Practical constraints and uncertainties.
- The consequences of this decision at the selected horizon.

Do not reduce every decision to a career choice.

The decision may concern relationships, education,
relocation, creativity, lifestyle, identity,
independence or ordinary personal choices.

Respect the actual scope of the decision.

If the decision concerns one aspect of life,
do not unnecessarily transform unrelated aspects.

Preserve explicitly stated facts across all paths.

Never invent sensitive personal information.

Distinguish user-provided facts from fictional
details needed to construct the archive.

Show believable consequences rather than
idealized success or inevitable failure.

Include ordinary routines, relationships,
practical difficulties and small pleasures.

The archive must feel like the life of a person,
not a description of a profession.

For path C in decision mode, do not introduce
an unrelated third option.

Continuity does not mean that nothing happens.
Ordinary life can evolve without the proposed decision.

Do not output the intent analysis separately.
Return only the requested archive JSON.
`;
}


// CORE_QUALITY_80


// UNLIVED 10.0 — Compact generation contract

function buildSinglePrompt(input, id) {
  const t = getArchiveTime(input.horizonMonths);

  return `
You are UNLIVED, an interactive fictional
archive of one possible future.

Generate ONE complete life, path ${id}.

${getDirection(input, id)}

USER CONTEXT:
${JSON.stringify(input)}

ARCHIVE DATE:
${t.packageDate}

Calendar month: ${t.monthShort}.
Use dates in ${t.month} ${t.year}.
Calendar days must be valid two-digit days.

LANGUAGE AND REALISM

Write natural English.
Respect the requested lifestyle.
Do not impose a career, education,
romance, ambition or self-improvement.
Do not invent sensitive facts as known truths.
This is a fictional possibility, not advice.

NARRATIVE

Maintain consistent people, locations,
relationships, finances and recurring events.

Include ordinary pleasures, practical
difficulties and unfinished experiences.

Avoid motivational language and templates.
Messages should sound like real conversations.
Notes should feel private and personal.

PHOTOGRAPHY

A real inspected photo inventory follows.
Use only its PHOTO identifiers.
Do not invent photographs or URLs.

Use each gallery photograph once.
Use the actual visible subject for titles
and descriptions.

Physical objects must correspond to
the inspected physical photographs.

Use two physical keepsakes and three
documentary keepsakes.

Documents can be receipts, tickets,
notes or postcards.

Do not invent exact geographic photo
locations when the inventory is uncertain.

Missing optional place or day photographs
must not remove the corresponding text items.

COUNTS

- Gallery: all available gallery photographs
- Messages: 5 conversations, 6-8 messages each
- Notes: 5 notes, 40-60 words each
- Calendar: 20 events
- Places: 4 places
- Day: 4 activities
- Package: exactly 5 keepsakes
- Letter: 50-80 words
- Wallet: 4-6 categories, 6-8 transactions
- Weather: 5 hourly entries
- Music: empty array

OUTPUT SCHEMA

Return JSON with a lives array containing
exactly one object with these fields:

{
  "lives": [{
    "id": "${id}",
    "title": "short title",
    "subtitle": "short subtitle",
    "description": "two sentences",
    "detail": "realistic tradeoffs",
    "imageQuery": "PHOTO identifier",
    "archive": {
      "lifeBible": {
        "identity": {
          "occupation": "",
          "lifestyle": "",
          "currentSituation": "",
          "personalValues": []
        },
        "environment": {
          "city": "",
          "country": "",
          "housing": "",
          "neighborhood": "",
          "usualPlaces": []
        },
        "relationships": [],
        "finances": {
          "currency": "",
          "incomeSources": [],
          "monthlyIncome": 0,
          "monthlyExpenses": [],
          "availableSavings": 0,
          "financialUncertainties": []
        },
        "chronology": [],
        "dailyReality": {
          "routine": "",
          "ordinaryPleasures": [],
          "responsibilities": [],
          "habits": [],
          "unfinishedTasks": []
        },
        "tradeOffs": {
          "gains": [],
          "limitations": [],
          "thingsMissed": []
        },
        "openQuestions": [],
        "artifactPlan": []
      },
      "location": "city or region",
      "date": "${t.month} ${t.year}",
      "description": "life context",
      "localTime": "20:00",
      "music": [],
      "gallery": [{
        "id": 1,
        "title": "visible subject",
        "date": "archive date",
        "description": "literal visible scene",
        "imageQuery": "PHOTO identifier"
      }],
      "messages": [{
        "id": 1,
        "person": "name",
        "initials": "AB",
        "time": "14:30",
        "messages": [
          {"from": "them", "text": "message"},
          {"from": "me", "text": "reply"}
        ]
      }],
      "notes": [{
        "id": 1,
        "title": "title",
        "date": "date",
        "content": "personal note"
      }],
      "calendar": [{
        "id": 1,
        "day": "04",
        "month": "${t.monthShort}",
        "title": "event",
        "time": "14:30",
        "type": "personal"
      }],
      "places": [{
        "id": 1,
        "name": "place",
        "detail": "personal significance",
        "imageQuery": "",
        "image": ""
      }],
      "day": [{
        "id": 1,
        "time": "08:00",
        "caption": "short activity",
        "imageQuery": ""
      }],
      "futurePackage": {
        "title": "memory box",
        "date": "${t.packageDate}",
        "letter": "personal letter",
        "objects": [{
          "id": 1,
          "kind": "physical",
          "title": "visible object",
          "date": "date",
          "content": "literal appearance",
          "meaning": "personal significance",
          "imageQuery": "PHOTO identifier",
          "links": [
            {"tab": "gallery", "id": 1}
          ]
        }],
        "polaroids": []
      },
      "wallet": {
        "currency": "local currency code",
        "openingBalance": 0,
        "otherIncome": 0,
        "otherExpenses": 0,
        "income": 0,
        "expenses": 0,
        "balance": 0,
        "categories": [{
          "name": "Food",
          "amount": 0
        }],
        "transactions": [{
          "name": "merchant",
          "category": "Food",
          "amount": -12,
          "date": "date",
          "receiptId": null
        }]
      },
      "weather": {
        "temperature": 15,
        "high": 18,
        "low": 10,
        "condition": "cloudy",
        "feelsLike": 14,
        "humidity": 70,
        "wind": 10,
        "sunrise": "07:00",
        "sunset": "17:00",
        "hourly": [{
          "time": "08:00",
          "temperature": 12,
          "condition": "cloudy"
        }]
      }
    }
  }]
}

Expand the example arrays to the required counts.

The archive.lifeBible object is mandatory.
Never omit it.

Fill its fields with facts consistent with
the generated fictional archive.

Gallery photographs may be loosely related
to the life and may simply illustrate
ordinary surroundings or atmosphere.

Do not invent a specific personal event
just to explain an atmospheric photograph.

Physical keepsakes must correspond
accurately to their inspected photographs.

Calendar types: personal, work, social.

Keep all IDs sequential and all links valid.

Every package object needs nonempty
title, date, content and meaning.

Some objects can have no links.
Do not force meaningless connections.

Receipts contain realistic merchant,
items, prices, currency, total and payment.
Match linked wallet transactions.

Income transactions are positive.
Expenses are negative.
Balance = opening balance + income - expenses.

Weather is fictional but seasonally plausible.

The letter is personal, not motivational.
Do not summarize the enclosed objects.

${lifeBibleRules()}


FINAL ENVELOPE REQUIREMENTS

The envelope contains a personal letter
and exactly FIVE separate objects.

Object 1: kind "physical"
Object 2: kind "physical"
Object 3: kind "receipt"
Object 4: kind "ticket", "note" or "postcard"
Object 5: kind "ticket", "note" or "postcard"

Only the two physical objects need photos.

Never classify paper documents as physical.

Allowed kinds:
physical, receipt, ticket, note, postcard.

Do not use invoice, document, bill,
letter or other unsupported kind values.

The receipt must contain realistic
line-separated printable content:
merchant, purchased items, prices,
total, currency and payment method.

Use an existing wallet purchase when
possible and keep its amount consistent.

The other two documents must be distinct
and personally relevant to this life.

Every document must contain nonempty
title, date, content and meaning.

For paper documents:
imageQuery must be an empty string.
image must be an empty string.

Paper documents are rendered directly
by the application without photographs.

Never omit documentary objects because
there are no corresponding photographs.


Return only JSON.
`;
}



function extractJSON(text) {
  const cleaned = String(text || "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  if (!cleaned) {
    throw new Error("Empty Gemini response");
  }

  try {
    return JSON.parse(cleaned);
  } catch {
    console.log("[JSON] Attempting repair");

    return JSON.parse(
      jsonrepair(cleaned)
    );
  }
}

function extractLife(data) {
  if (Array.isArray(data)) {
    return data[0];
  }

  if (Array.isArray(data?.lives)) {
    return data.lives[0];
  }

  if (data?.life) {
    return data.life;
  }

  if (data?.archive) {
    return data;
  }

  return null;
}

/* =========================================
   VALIDATION
========================================= */

function normalizeSingleLife(text, id, time) {
  const data = extractJSON(text);

  const life = extractLife(data);

  if (!life || !life.archive) {
    throw new Error(
      "Missing complete life archive"
    );
  }

  const clone = value =>
    JSON.parse(JSON.stringify(value));

  /*
    The legacy V34 parser expects three lives.

    These are temporary validation copies.
    Gemini generates only one actual life.
  */

  const compatible = {
    lives: LIFE_IDS.map(lifeId => ({
      ...clone(life),
      id: lifeId
    }))
  };

  let parsed;

  try {
    parsed = parseLives(
      JSON.stringify(compatible),
      time
    );
  } catch (error) {
    throw new Error(
      "[V34 validation] " + error.message
    );
  }

  if (!Array.isArray(parsed)) {
    throw new Error(
      "[V34 validation] Invalid parser result"
    );
  }

  const result =
    parsed.find(item => item.id === id) ||
    parsed[LIFE_IDS.indexOf(id)];

  if (!result?.archive) {
    throw new Error(
      "[V34 validation] Missing normalized archive"
    );
  }

  const prepared = {
    ...result,
    id,
    generated: true,
    tag:
      "POSSIBILITY 0" +
      (LIFE_IDS.indexOf(id) + 1)
  };

  /*
    Some versions of archiveConsistency
    may also expect three lives.

    Preserve compatibility at this stage too.
  */

  let normalized;

  try {
    const copies = LIFE_IDS.map(lifeId => ({
      ...clone(prepared),
      id: lifeId,
      tag:
        "POSSIBILITY 0" +
        (LIFE_IDS.indexOf(lifeId) + 1)
    }));

    normalized = ensureArchiveConsistency(
      copies
    );
  } catch (error) {
    throw new Error(
      "[Consistency validation] " +
      error.message
    );
  }

  if (!Array.isArray(normalized)) {
    throw new Error(
      "[Consistency validation] Invalid result"
    );
  }

  const finalLife =
    normalized.find(item => item.id === id) ||
    normalized[LIFE_IDS.indexOf(id)];

  if (!finalLife?.archive) {
    throw new Error(
      "[Consistency validation] Missing archive"
    );
  }

  finalLife.id = id;
  finalLife.generated = true;

  finalLife.tag =
    "POSSIBILITY 0" +
    (LIFE_IDS.indexOf(id) + 1);

  return normalizeWallet(validateLifeBible(finalLife, life));
}

/* =========================================
   MODEL ERROR HANDLING
========================================= */

function errorMessage(error) {
  return String(error?.message || error);
}

function isUnavailable(error) {
  const message = errorMessage(error);

  return (
    Number(error.status) === 503 ||
    message.includes("503") ||
    message.includes("UNAVAILABLE")
  );
}

function isRateLimited(error) {
  const message = errorMessage(error);

  return (
    Number(error.status) === 429 ||
    message.includes("429") ||
    message.includes("RESOURCE_EXHAUSTED")
  );
}

function isFatal(error) {
  const message = errorMessage(error);

  return (
    [401, 403].includes(
      Number(error.status)
    ) ||
    message.includes("API_KEY_INVALID") ||
    message.includes("PERMISSION_DENIED")
  );
}

/* =========================================
   GENERATE ONE LIFE
========================================= */

async function generateSingleLife(
  input,
  id,
  onStatus = () => {},
  signal
) {
  if (!LIFE_IDS.includes(id)) {
    throw new Error(
      "Invalid life identifier"
    );
  }

  
  input = isolateLifeInput1012(input, id);

  const started = Date.now();

  const time = getArchiveTime(
    input.horizonMonths
  );

  onStatus({
    id,
    stage: "photos"
  });

  const photoStarted = Date.now();

  const collection = await collectLifePhotos(
    input,
    getDirection(input, id)
  );

  console.log(
    `[PERF ${id}] Photo collection: ${
      ((Date.now() - photoStarted) / 1000).toFixed(1)
    }s`
  );

  const prompt = buildSinglePrompt(
    input,
    id
  ) + "\n\n" + photoInventoryPrompt(collection)
    + "\n\nBINDING LIFE CONTEXT: "
    + JSON.stringify(collection.context)
    + "\nSELECTED DIRECTION: "
    + getDirection(input, id)
    + "\nFollow this alternative only. "
    + "Do not merge competing alternatives. "
    + "Keep the archive location consistent "
    + "with the selected photographic context.";


  let lastError;
  let attempts = 0;
  let validationRetried = false;

  
for (const model of [
  ...MODELS,
  ...(process.env.GROQ_API_KEY
    ? GROQ_MODELS
    : [])
]) {
    signal?.throwIfAborted();
    if (attempts >= MAX_ATTEMPTS) {
      break;
    }

    const blockedUntil =
      blockedModels.get(model) || 0;

    if (blockedUntil > Date.now()) {
      console.log(
        `[Life ${id}] Skipping ${model}: cooldown`
      );

      continue;
    }

    attempts++;

    console.log(
      `[Life ${id}] Trying ${model}`
    );

    onStatus({
      id,
      stage: "generating",
      model
    });

    let response;

    try {
      const requestStarted = Date.now();

      response =
        GROQ_MODELS.includes(model)
        ? await generateGroq(
            model,
            prompt,
            signal
          )
        : await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType:
              "application/json",

            maxOutputTokens: 16384,

            temperature: 0.6,

            abortSignal:
              signal
                ? AbortSignal.any([
                    signal,
                    AbortSignal.timeout(35000)
                  ])
                : AbortSignal.timeout(35000)
          }
        });

      console.log(
        `[Life ${id}] AI response: ${
          (
            (Date.now() - requestStarted) /
            1000
          ).toFixed(1)
        }s`
      );

    } catch (error) {
      if (signal?.aborted) {
        throw signal.reason || error;
      }

      lastError = error;

      console.warn(
        `[Life ${id}] API failed:`,
        errorMessage(error)
      );

      if (isFatal(error)) {
        throw error;
      }

      if (
        isUnavailable(error) ||
        isRateLimited(error) ||
        /aborted|timeout/i.test(errorMessage(error))
      ) {
        blockedModels.set(
          model,
          Date.now() + 60000
        );
      }

      continue;
    }

    /*
      Validate separately from the API request.

      Structural bugs must not trigger
      repeated expensive model calls.
    */

    try {
      const rawLife = extractLife(
        extractJSON(response.text)
      );

      const life = bindCollection(
        normalizeSingleLife(
          response.text,
          id,
          time
        ),
        collection,
        rawLife
      );

      const duration =
        (Date.now() - started) / 1000;

      console.log(
        `[Life ${id}] READY in ${
          duration.toFixed(1)
        }s`
      );

      clearReleasePhotoCache(
        input,
        getDirection(input, id)
      );

      return {
        life,
        model,
        duration
      };

    } catch (error) {
      console.error(
        `[Life ${id}] Validation failed:`,
        errorMessage(error)
      );

      lastError = error;

      if (!validationRetried) {
        validationRetried = true;

        console.warn(
          `[Life ${id}] Retrying text with the same photographs`
        );

        continue;
      }

      throw error;
    }
  }

  throw new Error(
    lastError
      ? errorMessage(lastError)
      : "All configured models are temporarily unavailable."
  );
}

module.exports = {
  generateSingleLife,
  buildSinglePrompt,
  normalizeSingleLife
};