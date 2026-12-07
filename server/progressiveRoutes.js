const { finalizePhotoFirst } = require("./photoFirst");
const express = require("express");

const {
  generateSingleLife
} = require("./progressiveEngine");

const {
  enrichLives
} = require("./imageSearch");

const router = express.Router();

const LIFE_IDS = ["A", "B", "C"];

const TEXT_CONCURRENCY = 1;

let activeGeneration = false;

async function runQueue(
  items,
  concurrency,
  worker
) {
  let index = 0;

  async function runWorker() {
    while (index < items.length) {
      const current = items[index++];

      await worker(current);
    }
  }

  await Promise.all(
    Array.from(
      {
        length: Math.min(
          concurrency,
          items.length
        )
      },
      runWorker
    )
  );
}

router.post(
  "/generate-progressive",
  async (req, res) => {

    if (activeGeneration) {
      return res.status(429).json({
        success: false,
        error:
          "Another archive is being generated."
      });
    }

    const input = req.body || {};

    const mode = input.explorationMode;

    if (
      !["decision", "explore"].includes(mode)
    ) {
      return res.status(400).json({
        success: false,
        error: "Invalid exploration mode."
      });
    }

    if (
      mode === "decision" &&
      !String(input.decision || "").trim() &&
      !String(input.firstOption || "").trim()
    ) {
      return res.status(400).json({
        success: false,
        error: "Please describe your decision."
      });
    }

    if (
      mode === "explore" &&
      !String(input.interests || "").trim()
    ) {
      return res.status(400).json({
        success: false,
        error: "Please describe your interests."
      });
    }

    const requestedCount = Number(input.lifeCount);
    const count = mode === "explore"
      ? (requestedCount === 2 ? 2 : 1)
      : (requestedCount === 3 ? 3 : 2);

    const selectedIds = LIFE_IDS.slice(0, count);

    activeGeneration = true;

    const started = Date.now();

    let disconnected = false;

    const controller = new AbortController();

    const results = new Map();

    const failures = [];

    const photoTasks = [];
    const usedPhotos = new Set();

    res.setHeader(
      "Content-Type",
      "application/x-ndjson; charset=utf-8"
    );

    res.setHeader(
      "Cache-Control",
      "no-cache, no-transform"
    );

    res.setHeader(
      "X-Accel-Buffering",
      "no"
    );

    res.flushHeaders();

    res.on("close", () => {
      disconnected = true;
      controller.abort();
    });

    function send(event) {
      if (
        disconnected ||
        res.writableEnded
      ) {
        return;
      }

      res.write(
        JSON.stringify(event) + "\n"
      );
    }

    send({
      type: "start",
      total: count
    });

    const heartbeat = setInterval(() => {
      send({
        type: "heartbeat"
      });
    }, 10000);

    /*
      Only one archive is enriched at a time
      in this initial version.

      This prevents the existing image engine
      from overwhelming provider limits.
    */

    let imageQueue = Promise.resolve();

    function schedulePhotos(life) {
      const task = imageQueue.then(
        async () => {
          if (disconnected) return;

          const imageStarted = Date.now();

          send({
            type: "status",
            id: life.id,
            stage: "photos"
          });

          try {
            const enriched =
              await enrichLives([
                JSON.parse(
                  JSON.stringify(life)
                )
              ], usedPhotos);

            
            if (disconnected) return;

            console.log(
              "[Photo First] Finalizing archive"
            );

            const updated = enriched[0]
              ? await finalizePhotoFirst(
                  enriched[0],
                  controller.signal
                )
              : null;

            if (disconnected) return;
    

            if (!updated) {
              throw new Error(
                "Missing enriched archive"
              );
            }

            results.set(
              updated.id,
              updated
            );

            send({
              type: "life_updated",
              id: updated.id,
              life: updated,
              photosReady: true
            });

            console.log(
              `[Life ${life.id}] Photos: ${
                (
                  (Date.now() - imageStarted) /
                  1000
                ).toFixed(1)
              }s`
            );

          } catch (error) {
            console.warn(
              `[Life ${life.id}] Photos failed:`,
              error.message
            );

            send({
              type: "photo_error",
              id: life.id,
              message: error.message
            });
          }
        }
      );

      imageQueue = task.catch(() => {});

      photoTasks.push(task);
    }

    try {
      await runQueue(
        selectedIds,
        TEXT_CONCURRENCY,
        async id => {

          if (disconnected) return;

          try {
            const result =
              await generateSingleLife(
                input,
                id,
                status => {
                  send({
                    type: "status",
                    ...status
                  });
                },
                controller.signal
              );

            if (disconnected) return;

            results.set(
              id,
              result.life
            );

            /*
              Send the complete text archive
              immediately.

              Do not wait for images.
            */

            send({
              type: "life_ready",
              id,
              life: result.life,
              model: result.model,
              duration: result.duration,
              photosReady: true
            });

            send({
              type: "life_updated",
              id,
              life: result.life,
              photosReady: true
            });

          } catch (error) {
            failures.push({
              id,
              message: error.message
            });

            send({
              type: "life_error",
              id,
              message: error.message
            });
          }
        }
      );

      send({
        type: "text_complete",
        ready: results.size
      });

      await Promise.allSettled(
        photoTasks
      );

      const lives = selectedIds
        .map(id => results.get(id))
        .filter(Boolean);

      const duration =
        (Date.now() - started) / 1000;

      send({
        type: "complete",
        success: lives.length > 0,
        lives,
        failures,
        duration
      });

      console.log(
        `[Progressive] Finished in ${
          duration.toFixed(1)
        }s`
      );

    } catch (error) {
      send({
        type: "error",
        message: error.message
      });

    } finally {
      clearInterval(heartbeat);

      activeGeneration = false;

      if (!res.writableEnded) {
        res.end();
      }
    }
  }
);

module.exports = router;