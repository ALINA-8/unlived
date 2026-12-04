/* =========================================
   UNLIVED 4.5.3
   ARCHIVE CONSISTENCY
========================================= */

const ARCHIVE_TABS = [
  "gallery",
  "messages",
  "notes",
  "calendar",
  "places",
  "day"
];

const TAB_ALIASES = {
  photo: "gallery",
  photos: "gallery",
  photograph: "gallery",
  message: "messages",
  chat: "messages",
  conversation: "messages",
  note: "notes",
  event: "calendar",
  events: "calendar",
  place: "places",
  location: "places",
  locations: "places"
};

function asArray(value) {
  return Array.isArray(value)
    ? value
    : [];
}

function isObject(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

function validId(id) {
  return (
    (
      typeof id === "string" &&
      id.trim() !== ""
    ) ||
    (
      typeof id === "number" &&
      Number.isFinite(id)
    )
  );
}

/* =========================================
   NORMALIZE TAB NAMES
========================================= */

function normalizeTab(tab) {
  const value = String(tab || "")
    .trim()
    .toLowerCase();

  return TAB_ALIASES[value] || value;
}

/* =========================================
   UNIQUE ITEM IDS

   Preserve existing valid IDs.
   Assign IDs only when necessary.
========================================= */

function normalizeItems(items) {
  const source = asArray(items)
    .filter(isObject);

  const reserved = new Set(
    source
      .filter(item => validId(item.id))
      .map(item => String(item.id))
  );

  const used = new Set();

  let nextId = 1;

  return source.map(item => {
    let id = item.id;

    if (
      !validId(id) ||
      used.has(String(id))
    ) {
      while (
        used.has(String(nextId)) ||
        reserved.has(String(nextId))
      ) {
        nextId++;
      }

      id = nextId++;
    }

    used.add(String(id));

    return {
      ...item,
      id
    };
  });
}

/* =========================================
   VALIDATE ARTIFACT LINKS
========================================= */

function normalizeLink(link, archive) {
  if (!isObject(link)) {
    return null;
  }

  const tab = normalizeTab(
    link.tab ||
    link.type ||
    link.app
  );

  const id =
    link.id ??
    link.itemId ??
    link.artifactId;

  if (
    !ARCHIVE_TABS.includes(tab) ||
    !validId(id)
  ) {
    return null;
  }

  const target = asArray(
    archive[tab]
  ).find(item =>
    String(item.id) === String(id)
  );

  if (!target) {
    return null;
  }

  return {
    tab,
    id: target.id
  };
}

function normalizeLinks(links, archive) {
  const result = [];
  const used = new Set();

  for (const link of asArray(links)) {
    const normalized =
      normalizeLink(link, archive);

    if (!normalized) continue;

    const key =
      normalized.tab +
      ":" +
      String(normalized.id);

    if (used.has(key)) continue;

    used.add(key);
    result.push(normalized);
  }

  return result;
}

/* =========================================
   PACKAGE OBJECTS
========================================= */

function normalizePackageItem(
  item,
  archive
) {
  const rawLinks = [
    ...asArray(item.links),
    ...(isObject(item.link)
      ? [item.link]
      : [])
  ];

  const links = normalizeLinks(
    rawLinks,
    archive
  );

  const result = {
    ...item,
    links
  };

  if (links.length > 0) {
    result.link = links[0];
  } else {
    delete result.link;
  }

  return result;
}

function normalizePackage(archive) {
  const data = archive.futurePackage;

  if (!isObject(data)) {
    return;
  }

  archive.futurePackage = {
    ...data,

    objects: normalizeItems(
      data.objects
    ).map(item =>
      normalizePackageItem(
        item,
        archive
      )
    ),

    polaroids: normalizeItems(
      data.polaroids
    ).map(item =>
      normalizePackageItem(
        item,
        archive
      )
    )
  };
}

/* =========================================
   CONVERSATIONS
========================================= */

function normalizeMessages(threads) {
  return normalizeItems(threads)
    .map(thread => ({
      ...thread,

      messages: asArray(
        thread.messages
      )
        .filter(message =>
          isObject(message) &&
          typeof message.text === "string" &&
          message.text.trim()
        )
        .map(message => ({
          ...message,
          text: message.text.trim()
        }))
    }));
}

/* =========================================
   WALLET RECEIPT LINKS
========================================= */

function normalizeWallet(archive) {
  if (!isObject(archive.wallet)) {
    return;
  }

  const receipts = asArray(
    archive.futurePackage?.objects
  ).filter(item =>
    item.kind === "receipt"
  );

  if (
    !Array.isArray(
      archive.wallet.transactions
    )
  ) {
    return;
  }

  archive.wallet = {
    ...archive.wallet,

    transactions: normalizeItems(
      archive.wallet.transactions
    ).map(transaction => {
      const result = {
        ...transaction
      };

      if (
        transaction.receiptId === undefined ||
        transaction.receiptId === null
      ) {
        return result;
      }

      const receipt = receipts.find(item =>
        String(item.id) ===
        String(transaction.receiptId)
      );

      if (receipt) {
        result.receiptId = receipt.id;
      } else {
        delete result.receiptId;
      }

      return result;
    })
  };
}

/* =========================================
   MY DAY
========================================= */

function normalizeDay(items) {
  const validTime =
    /^([01]\d|2[0-3]):[0-5]\d$/;

  const day = normalizeItems(items);

  const timed = day
    .filter(item =>
      validTime.test(item.time || "")
    )
    .sort((a, b) =>
      a.time.localeCompare(b.time)
    );

  const untimed = day.filter(item =>
    !validTime.test(item.time || "")
  );

  return [
    ...timed,
    ...untimed
  ];
}

/* =========================================
   OPTIONAL SOUNDTRACK LINKS

   Music is currently hidden in the UI.
   Preserve its existing archive data.
========================================= */

function normalizeMusic(archive) {
  if (!Array.isArray(archive.music)) {
    return;
  }

  archive.music = normalizeItems(
    archive.music
  ).map(item =>
    normalizePackageItem(
      item,
      archive
    )
  );
}

/* =========================================
   SINGLE LIFE
========================================= */

function normalizeLife(life) {
  if (
    !isObject(life) ||
    !isObject(life.archive)
  ) {
    throw new Error(
      "Invalid life archive."
    );
  }

  const archive = {
    ...life.archive
  };

  for (const tab of ARCHIVE_TABS) {
    archive[tab] = normalizeItems(
      archive[tab]
    );
  }

  archive.messages =
    normalizeMessages(
      archive.messages
    );

  archive.day =
    normalizeDay(
      archive.day
    );

  normalizePackage(archive);
  normalizeWallet(archive);
  normalizeMusic(archive);

  return {
    ...life,
    archive
  };
}

/* =========================================
   ALL THREE LIVES
========================================= */

function ensureArchiveConsistency(lives) {
  if (
    !Array.isArray(lives) ||
    lives.length !== 3
  ) {
    throw new Error(
      "Expected three possible lives."
    );
  }

  return normalizeItems(lives)
    .map(normalizeLife);
}

/* =========================================
   DIAGNOSTIC REPORT
========================================= */

function getArchiveReport(lives) {
  return asArray(lives).map(life => {
    const archive =
      life.archive || {};

    const objects = asArray(
      archive.futurePackage?.objects
    );

    const polaroids = asArray(
      archive.futurePackage?.polaroids
    );

    const connectedObjects = [
      ...objects,
      ...polaroids
    ];

    return {
      life: life.title,

      location: archive.location,

      photographs:
        asArray(archive.gallery).length,

      conversations:
        asArray(archive.messages).length,

      notes:
        asArray(archive.notes).length,

      events:
        asArray(archive.calendar).length,

      places:
        asArray(archive.places).length,

      dayMoments:
        asArray(archive.day).length,

      keepsakes: objects.length,

      polaroids: polaroids.length,

      validConnections:
        connectedObjects.reduce(
          (total, item) =>
            total +
            asArray(item.links).length,
          0
        )
    };
  });
}

module.exports = {
  ensureArchiveConsistency,
  getArchiveReport
};