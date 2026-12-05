require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("node:path");

const { GoogleGenAI } = require("@google/genai");

const {
  buildPrompt,
  parseLives
} = require("./lifeEngineV34");

const {
  getArchiveTime
} = require("./archiveTime");

const {
  enrichLives
} = require("./imageSearch");

const {
  enhancePrompt
} = require("./narrativeRules");

const {
  ensureArchiveConsistency,
  getArchiveReport
} = require("./archiveConsistency");

const app = express();

const PORT = process.env.PORT || 3001;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3.5-flash",
  "gemini-3.6-flash",
  "gemini-3.7-flash",
  "gemini-3.8-flash",
  "gemma-4-26b-a4b-it",
  "gemma-4-31b-it"
];

app.use(
  cors({
    origin: (
      process.env.FRONTEND_ORIGINS ||
      "http://localhost:5173"
    )
      .split(",")
      .map(value => value.trim())
      .filter(Boolean)
  })
);

app.use(
  express.json({
    limit: "256kb"
  })
);

app.use(
  "/photos",
  express.static(
    path.join(__dirname, "photo-cache")
  )
);

// UNLIVED 10.3 — API Protection

if (process.env.RENDER) {
  app.set("trust proxy", 1);
}

app.use(require("./apiProtection"));

let busy = false;

/* =========================================
   AI GENERATION
========================================= */

async function generate(
  prompt,
  parse = x => x,
  json = false
) {
  for (const model of MODELS) {
    try {
      console.log("Trying model:", model);

      const response =
        await ai.models.generateContent({
          model,
          contents: prompt,

          ...(
            json &&
            model.startsWith("gemini")
              ? {
                  config: {
                    responseMimeType:
                      "application/json",

                    maxOutputTokens: 32768
                  }
                }
              : {}
          )
        });

      if (!response.text?.trim()) {
        throw new Error("Empty response");
      }

      const result = parse(response.text);

      console.log("Success:", model);

      return {
        model,
        result
      };

    } catch (error) {
      console.error(
        "Failed:",
        model,
        error.message
      );

      if (
        [401, 403].includes(
          Number(error.status || error.code)
        )
      ) {
        throw new Error(
          "Check API key and permissions"
        );
      }
    }
  }

  throw new Error(
    "AI unavailable. Please try again later."
  );
}

/* =========================================
   SERVER STATUS
========================================= */

app.get("/", (_, res) => {
  res.json({
    project: "UNLIVED",
    version: "4.5.3",
    status: "online"
  });
});

app.get("/api/health", (_, res) => {
  res.json({
    success: true,
    busy,
    version: "4.5.3",
    narrativeIntelligence: true,
    archiveConsistency: true
  });
});

/* =========================================
   AI TEST
========================================= */

app.get("/api/test-ai", async (_, res) => {
  try {
    const result = await generate(
      "Write a short fictional diary entry."
    );

    res.json({
      success: true,
      model: result.model,
      generated: result.result
    });

  } catch (error) {
    res.status(503).json({
      success: false,
      error: error.message
    });
  }
});

/* =========================================
   GENERATE THREE POSSIBLE LIVES
========================================= */

app.post(
  "/api/generate-lives",
  async (req, res) => {

    const {
      explorationMode,
      decision,
      firstOption,
      secondOption,
      interests,
      horizonMonths
    } = req.body || {};

    const valid = value =>
      typeof value === "string" &&
      value.trim() &&
      value.length <= 3000;

    const validInput =
      explorationMode === "decision"
        ? [
            decision,
            firstOption,
            secondOption
          ].every(valid)

        : explorationMode === "explore" &&
          valid(interests);

    if (!validInput) {
      return res.status(400).json({
        success: false,
        error: "Please complete the form."
      });
    }

    if (busy) {
      return res.status(429).json({
        success: false,
        error: "Generation already running."
      });
    }

    busy = true;

    const startedAt = Date.now();

    try {
      const allowedHorizons = [
        6, 12, 36, 60, 120
      ];

      const requestedHorizon =
        Number(horizonMonths);

      const horizon =
        allowedHorizons.includes(
          requestedHorizon
        )
          ? requestedHorizon
          : 12;

      const input =
        explorationMode === "decision"
          ? {
              explorationMode,
              decision: decision.trim(),
              firstOption: firstOption.trim(),
              secondOption: secondOption.trim(),
              horizonMonths: horizon
            }
          : {
              explorationMode,
              interests: interests.trim(),
              horizonMonths: horizon
            };

      console.log(
        "\n--- UNLIVED GENERATION ---"
      );

      console.log(
        "Horizon:",
        horizon,
        "months"
      );

      /* 1. Establish archive time */

      const time = getArchiveTime(horizon);

      /* 2. Build original prompt */

      const originalPrompt =
        buildPrompt(input);

      /* 3. Add narrative intelligence */

      const prompt =
        enhancePrompt(originalPrompt);

      console.log(
        "Generating three possible lives..."
      );

      /* 4. Generate and parse */

      const result = await generate(
        prompt,

        text => {
          const parsed = parseLives(
            text,
            time
          );

          return ensureArchiveConsistency(
            parsed
          );
        },

        true
      );

      /* 5. Find photographs */

      console.log(
        "Searching for archive photographs..."
      );

      const lives = await enrichLives(
        result.result
      );

      /* 6. Diagnostic report */

      const report = getArchiveReport(lives);

      console.table(report);

      const duration = Math.round(
        (Date.now() - startedAt) / 1000
      );

      console.log(
        `Generation completed in ${duration}s`
      );

      /* 7. Return archive */

      res.json({
        success: true,
        model: result.model,
        lives,
        duration,
        report
      });

    } catch (error) {
      console.error(
        "Generation error:",
        error.message
      );

      res.status(503).json({
        success: false,
        error: error.message
      });

    } finally {
      busy = false;
    }
  }
);

/* =========================================
   START SERVER
========================================= */
// UNLIVED 5.0 — Progressive generation

const progressiveRoutes =
  require("./progressiveRoutes");

app.use(
  "/api",
  progressiveRoutes
);


// UNLIVED 7.7
const fragmentsIntelligence =
  require("./fragmentsIntelligence");

app.use(
  "/api",
  express.json({ limit: "256kb" }),
  fragmentsIntelligence
);

app.listen(PORT, () => {
  console.log(
    `UNLIVED 4.5.3 running on port ${PORT}`
  );

  console.log(
    "Narrative intelligence: enabled"
  );

  console.log(
    "Archive consistency: enabled"
  );
});