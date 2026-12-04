const base = require("./lifeEngineV33");

const { getArchiveTime } = require("./archiveTime");

function buildPrompt(input) {
  const t = getArchiveTime(input.horizonMonths);

  return base.buildPrompt(input) + `

FINAL RULES:

All dates in ${t.month} ${t.year}.

Days 01-${t.daysInMonth}.

Calendar month ${t.monthShort}.

Snapshot date ${t.packageDate}.

Use plausible local time and IANA timezone.

Weather simulated for the location and season.

Add archive.wallet:

{
  "currency": "EUR",
  "balance": 1200,
  "income": 1800,
  "expenses": 1000,
  "categories": [
    {
      "name": "Housing",
      "amount": 650
    }
  ],
  "transactions": [
    {
      "name": "Bookstore",
      "category": "Shopping",
      "amount": -24.5,
      "date": "${t.month} 04",
      "receiptId": null
    }
  ]
}

Generate 4-6 categories and 6-8 transactions,
local currency, matching receiptId where applicable.

Add archive.weather:

{
  "temperature": 19,
  "high": 22,
  "low": 15,
  "condition": "cloudy",
  "feelsLike": 18,
  "humidity": 72,
  "wind": 14,
  "sunrise": "07:12",
  "sunset": "19:35",
  "hourly": [
    {
      "time": "08:00",
      "temperature": 15,
      "condition": "cloudy"
    }
  ]
}

Five hourly entries.

Allowed conditions:
sunny, partly-cloudy, cloudy, rain,
storm, fog, snow, clear-night.

Keep original counts of messages,
notes and events.

Return only JSON.
`;
}

const num = x =>
  Number.isFinite(Number(x))
    ? Number(x)
    : 0;

function parseLives(text, t = getArchiveTime()) {
  return base.parseLives(text, t).map(l => {
    const a = l.archive;

    a.date = `${t.month} ${t.year}`;

    a.archiveTime = t.isoDate;

    a.dayDate = t.packageDate;

    a.localTime =
      /^([01]\d|2[0-3]):[0-5]\d$/.test(a.localTime)
        ? a.localTime
        : a.day?.at(-1)?.time || "18:42";

    a.futurePackage.date = t.packageDate;

    const w = a.wallet;

    if (w) {
      w.categories = (
        Array.isArray(w.categories)
          ? w.categories
          : []
      )
        .filter(x => x?.name)
        .map(x => ({
          ...x,
          amount: Math.max(0, num(x.amount))
        }));

      w.transactions = (
        Array.isArray(w.transactions)
          ? w.transactions
          : []
      )
        .filter(x => x?.name)
        .map((x, i) => ({
          ...x,
          id: i + 1,
          amount: num(x.amount)
        }));

      w.expenses = Math.round(
        w.categories.reduce(
          (n, x) => n + x.amount,
          0
        ) * 100
      ) / 100;

      w.balance = num(w.balance);
      w.income = num(w.income);
    }

    const v = a.weather;

    if (v) {
      for (const k of [
        "temperature",
        "high",
        "low",
        "feelsLike",
        "humidity",
        "wind"
      ]) {
        v[k] = num(v[k]);
      }

      v.hourly = (
        Array.isArray(v.hourly)
          ? v.hourly
          : []
      )
        .slice(0, 5)
        .map(x => ({
          ...x,
          temperature: num(x.temperature)
        }));
    }

    return l;
  });
}

module.exports = {
  buildPrompt,
  parseLives
};