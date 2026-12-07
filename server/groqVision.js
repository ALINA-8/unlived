
const sharp = require("sharp");
const { jsonrepair } = require("jsonrepair");

const MODEL = "qwen/qwen3.8-27b";
const cache = new Map();

let queue = Promise.resolve();
let blockedUntil = 0;

async function executeVision(parts, signal) {

  if (
    typeof blockedUntil === "number" &&
    blockedUntil > Date.now()
  ) {
    throw new Error(
      "Groq Vision temporarily unavailable"
    );
  }


  signal?.throwIfAborted();

  const photos = [];
  let metadata = {};

  for (const part of parts) {
    if (part.inlineData) {
      photos.push({
        ...metadata,
        data: part.inlineData.data
      });
    } else {
      try {
        const value = JSON.parse(part.text);

        if (value.key) metadata = value;
      } catch {}
    }
  }

  if (!photos.length) {
    throw new Error("No images");
  }

  const crypto = require("crypto");

  const key = crypto
    .createHash("sha256")
    .update(JSON.stringify(photos))
    .digest("hex");

  if (cache.has(key)) {
    return cache.get(key);
  }

  const columns = Math.min(4, photos.length);
  const rows = Math.ceil(photos.length / columns);

  const tile = 224;
  const labelHeight = 28;
  const cellHeight = tile + labelHeight;

  const layers = [];

  for (let i = 0; i < photos.length; i++) {
    const x = (i % columns) * tile;
    const y = Math.floor(i / columns) * cellHeight;

    const image = await sharp(
      Buffer.from(photos[i].data, "base64")
    )
      .resize(tile, tile, {
        fit: "contain",
        background: "#ffffff"
      })
      .jpeg({ quality: 82 })
      .toBuffer();

    layers.push({
      input: image,
      left: x,
      top: y + labelHeight
    });

    const label = Buffer.from(
      `<svg width="${tile}" height="${labelHeight}">
        <rect width="100%" height="100%" fill="white"/>
        <text x="10" y="21" font-size="21"
          font-family="sans-serif" fill="black">
          PHOTO ${i + 1}
        </text>
      </svg>`
    );

    layers.push({
      input: label,
      left: x,
      top: y
    });
  }

  const sheet = await sharp({
    create: {
      width: columns * tile,
      height: rows * cellHeight,
      channels: 3,
      background: "#ffffff"
    }
  })
    .composite(layers)
    .jpeg({ quality: 85 })
    .toBuffer();

  const inventory = photos.map((photo, i) => ({
    number: i + 1,
    key: photo.key,
    role: photo.role,
    query: photo.searchTheme
  }));

  const prompt = `
Inspect each numbered photo separately.

${JSON.stringify(inventory)}

Return {"images":[...]}.
One result for every photo, using its exact key.

Fields:
key, accept, relevance (0-3), usable,
subject, description, locationCertain,
category, subjectKey, sceneKey.

Describe only visible content.
Physical: accept only a clearly visible portable
personal object, not scenery or incidental objects.
Day: accept only a scene matching the activity.
Place: reject unrelated locations.
Gallery: accept plausible everyday photography.
Cover: match geographic context.
Reject illustrations and advertisements.
Keep descriptions under 15 words.
English JSON only.
`;

  for (let attempt = 0; attempt < 2; attempt++) {
    signal?.throwIfAborted();

    const delay = blockedUntil - Date.now();

    if (delay > 0) {
      console.log(
        "[Vision 10.10] Quota wait:",
        Math.ceil(delay / 1000)
      );

      await new Promise(resolve =>
        setTimeout(resolve, delay)
      );
    }

    signal?.throwIfAborted();

    const timeout = AbortSignal.timeout(45000);

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization:
            "Bearer " + process.env.GROQ_API_KEY,
          "Content-Type": "application/json"
        },
        signal: signal
          ? AbortSignal.any([signal, timeout])
          : timeout,
        body: JSON.stringify({
          model: MODEL,
          messages: [{
            role: "user",
            content: [
              { type: "text", text: prompt },
              {
                type: "image_url",
                image_url: {
                  url: "data:image/jpeg;base64," +
                    sheet.toString("base64")
                }
              }
            ]
          }],
          temperature: 0.1,
          max_completion_tokens: 4096
        })
      }
    );

    const data = await response.json();

    
if (response.status === 429) {
  blockedUntil = Date.now() + 65000;

  throw new Error(
    "Groq Vision quota exhausted; skipping wait"
  );
}


    if (!response.ok) {
      throw new Error(
        "Vision HTTP " + response.status +
        ": " + JSON.stringify(data.error || data)
      );
    }

    const choice = data.choices?.[0];

    if (
      !choice?.message?.content ||
      choice.finish_reason === "length"
    ) {
      throw new Error("Incomplete vision response");
    }

    const result = JSON.parse(jsonrepair(
      choice.message.content
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "")
    ));

    if (!Array.isArray(result.images)) {
      throw new Error("Invalid vision result");
    }

    const expected = new Set(
      photos.map(photo => photo.key)
    );

    const received = new Set(
      result.images.map(photo => photo.key)
    );

    if (
      result.images.length !== photos.length ||
      [...expected].some(key => !received.has(key))
    ) {
      throw new Error("Incomplete photo inspection");
    }

    if (cache.size >= 100) {
      cache.delete(cache.keys().next().value);
    }

    cache.set(key, result);

    console.log("[Vision 10.10]", {
      photos: photos.length,
      sheets: 1,
      tokens: data.usage?.prompt_tokens
    });

    return result;
  }

  throw new Error("Vision quota unavailable");
}

function requestGroqVision(parts, signal) {
  const task = queue.then(() =>
    executeVision(parts, signal)
  );

  queue = task.catch(() => {});
  return task;
}

module.exports = { requestGroqVision };
