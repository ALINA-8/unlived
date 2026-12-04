function lifeBibleRules() {
  return `
==================================================
UNLIVED 7.1 — LIFE BIBLE
==================================================

Create one internally coherent possible life.

Before writing any archive artifacts, construct
a structured internal model of this life.

Include a "lifeBible" object inside the archive,
before the other archive properties.

Use the following structure:

{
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

  "relationships": [
    {
      "id": "person_1",
      "name": "",
      "relationship": "",
      "personality": "",
      "communicationStyle": "",
      "sharedHistory": ""
    }
  ],

  "finances": {
    "currency": "",
    "incomeSources": [],
    "monthlyIncome": 0,
    "monthlyExpenses": [],
    "availableSavings": 0,
    "financialUncertainties": []
  },

  "chronology": [
    {
      "id": "event_1",
      "date": "",
      "title": "",
      "description": "",
      "people": [],
      "location": ""
    }
  ],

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

  "openQuestions": [
    {
      "question": "",
      "context": ""
    }
  ],

  "artifactPlan": [
    {
      "object": "",
      "origin": "",
      "personalMeaning": "",
      "relatedEvents": []
    }
  ]
}

==================================================
SINGLE SOURCE OF TRUTH
==================================================

The Life Bible is the canonical source of facts
for every artifact in this archive.

Generate all messages, notes, calendar events,
photographs, daily activities, transactions,
places, keepsakes and letters from this model.

Do not independently invent contradictory facts.

If a person appears in multiple artifacts,
preserve their identity, relationship and history.

If an event appears in multiple artifacts,
preserve its date, participants and circumstances.

If a purchase appears in the wallet and package,
preserve its amount, currency and purpose.

If an object is connected to a calendar event,
the event must actually relate to that object.

Do not force every artifact to be connected.

Approximately half of the package objects may
have meaningful digital connections.

One connection is sufficient.
Two are welcome when natural.
Some objects should remain independent.

==================================================
HUMAN REALITY
==================================================

Respect the user's actual requested lifestyle.

Do not impose a career, education, relationship,
ambition or productivity-oriented lifestyle.

A possible life can be ordinary, unconventional,
quiet, uncertain, comfortable or difficult.

Do not treat financial success as happiness.

Do not automatically make unconventional
lifestyles miserable.

Do not automatically make ambitious lifestyles
successful.

Include realistic limitations without forcing
tragedy, loneliness or dramatic conflicts.

Allow ordinary events that have no deeper meaning.

People should have distinct communication styles.

Messages should resemble actual conversations,
not literary monologues or motivational quotes.

Notes may contain practical reminders, unfinished
thoughts, shopping lists or personal observations.

The life is ongoing, not a completed story.

When appropriate, include an unresolved question
about what might happen next.

==================================================
FINANCIAL CONSISTENCY
==================================================

Use the appropriate local currency.

Income, expenses, savings and current balance
must represent different financial concepts.

Do not confuse monthly income with savings.

Keep spending plausible relative to the person's
circumstances.

Do not invent guaranteed benefits, employment,
visa eligibility or legal entitlements.

Financial details are fictional estimates,
not verified predictions.

==================================================
MATERIAL WORLD
==================================================

Choose keepsakes from the full diversity of
ordinary material life.

Food, clothing, technology, household items,
personal care, gifts, work, hobbies, travel,
nature, repairs and unexpected everyday objects
are all valid.

No object category is automatically forbidden.

Avoid repeatedly choosing the same kinds of
objects across different lives.

An object does not need to be beautiful,
sentimental or permanent to be meaningful.

Separate the object's visible appearance
from its personal history.

==================================================
VISUAL CONSISTENCY
==================================================

Photographs illustrate the fictional archive.

Use simple, searchable visual subjects.

Avoid requiring stock photographs to reproduce
highly specific fictional events.

Image queries must describe visible content,
not abstract emotions or personal meanings.

Alternative image queries must preserve
the same essential visual subject.

Never invent image URLs.

==================================================
FINAL REQUIREMENTS
==================================================

Preserve the existing archive schema and all
required applications and artifact quantities.

The lifeBible object is additional internal data.
It does not replace any existing archive fields.

Keep all user-facing content in English.

The archive is a fictional possible life,
not a prediction or recommendation.

`;
}

function inspectLifeBible(life) {
  const bible = life?.archive?.lifeBible;

  const warnings = [];

  if (!bible || typeof bible !== "object") {
    return {
      available: false,
      warnings: ["Life Bible is missing"]
    };
  }

  const required = [
    "identity",
    "environment",
    "relationships",
    "finances",
    "chronology",
    "dailyReality",
    "tradeOffs",
    "openQuestions",
    "artifactPlan"
  ];

  for (const field of required) {
    if (bible[field] == null) {
      warnings.push("Missing field: " + field);
    }
  }

  for (const field of [
    "relationships",
    "chronology",
    "openQuestions",
    "artifactPlan"
  ]) {
    if (
      bible[field] != null &&
      !Array.isArray(bible[field])
    ) {
      warnings.push(
        field + " must be an array"
      );
    }
  }

  return {
    available: true,
    warnings
  };
}

module.exports = {
  lifeBibleRules,
  inspectLifeBible
};
