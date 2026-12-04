import { useState, useRef } from "react";

import {
  getHackathonLives,
  DEMO_SETTINGS
} from "../data/hackathonDemo";

import "./HackathonDemo.css";

const FORMAT = "UNLIVED_ARCHIVE";
const VERSION = 1;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

/* =========================================
   ARCHIVE EXPORT
========================================= */

export function exportArchive(lives, settings = {}) {
  if (
    !Array.isArray(lives) ||
    (lives.length < 1 || lives.length > 3)
  ) {
    throw new Error(
      "There must be one to three lives to export."
    );
  }

  const payload = {
    format: FORMAT,
    version: VERSION,

    exportedAt:
      new Date().toISOString(),

    settings,

    lives
  };

  const blob = new Blob(
    [JSON.stringify(payload, null, 2)],
    {
      type: "application/json"
    }
  );

  const url =
    URL.createObjectURL(blob);

  const anchor =
    document.createElement("a");

  anchor.href = url;

  anchor.download =
    "UNLIVED-" +
    new Date()
      .toISOString()
      .slice(0, 10) +
    ".json";

  document.body.appendChild(anchor);

  anchor.click();

  anchor.remove();

  setTimeout(
    () => URL.revokeObjectURL(url),
    1000
  );
}

/* =========================================
   IMPORT VALIDATION
========================================= */

function validateArchive(data) {
  if (
    !data ||
    data.format !== FORMAT ||
    data.version !== VERSION
  ) {
    throw new Error(
      "This is not a supported UNLIVED archive."
    );
  }

  if (
    !Array.isArray(data.lives) ||
    (data.lives.length < 1 || data.lives.length > 3)
  ) {
    throw new Error(
      "The archive must contain one to three lives."
    );
  }

  const ids = new Set();

  for (const life of data.lives) {
    if (
      !life ||
      typeof life.title !== "string" ||
      !life.title.trim() ||
      !["string", "number"].includes(
        typeof life.id
      ) ||
      !life.archive ||
      typeof life.archive !== "object"
    ) {
      throw new Error(
        "The archive contains an invalid life."
      );
    }

    const id = String(life.id);

    if (ids.has(id)) {
      throw new Error(
        "The archive contains duplicate life IDs."
      );
    }

    ids.add(id);

    for (const key of [
      "gallery",
      "messages",
      "notes",
      "calendar",
      "places"
    ]) {
      if (
        !Array.isArray(life.archive[key])
      ) {
        throw new Error(
          `Missing or invalid ${key} in ${life.title}.`
        );
      }

      if (
        life.archive[key].some(
          item =>
            !item ||
            typeof item !== "object" ||
            Array.isArray(item)
        )
      ) {
        throw new Error(
          `Invalid items in ${key}.`
        );
      }
    }

    for (const thread of life.archive.messages) {
      if (
        !Array.isArray(thread.messages) ||
        thread.messages.some(
          message =>
            !message ||
            typeof message.text !== "string"
        )
      ) {
        throw new Error(
          "Invalid conversation data."
        );
      }
    }
  }

  return {
    lives: data.lives.map(life => ({
      ...life,
      generated: true
    })),

    settings: {
      explorationMode:
        data.settings?.explorationMode === "decision"
          ? "decision"
          : "explore",

      decision:
        String(data.settings?.decision || ""),

      firstOption:
        String(data.settings?.firstOption || ""),

      secondOption:
        String(data.settings?.secondOption || ""),

      interests:
        String(
          data.settings?.interests ||
          "Imported archive"
        ),

      horizonMonths:
        [6, 12, 36, 60, 120].includes(
          Number(data.settings?.horizonMonths)
        )
          ? Number(data.settings.horizonMonths)
          : 12
    }
  };
}

/* =========================================
   GENERATION LOADING SCREEN
========================================= */

export function GenerationScreen({
  onCancel
}) {
  return (
    <div
      className="hack-generation-screen"
      role="status"
      aria-live="polite"
    >

      <div className="hack-generation-inner">

        <small>
          UNLIVED / GENERATION IN PROGRESS
        </small>

        <svg
          className="hack-branch-animation"
          viewBox="0 0 300 200"
          aria-hidden="true"
        >

          <path
            className="hack-branch-trunk"
            d="M150 175V105"
          />

          <path
            className="hack-branch-path branch-one"
            d="M150 105C150 65 45 100 45 30"
          />

          <path
            className="hack-branch-path branch-two"
            d="M150 105V30"
          />

          <path
            className="hack-branch-path branch-three"
            d="M150 105C150 65 255 100 255 30"
          />

          <circle
            className="hack-branch-origin"
            cx="150"
            cy="175"
            r="5"
          />

          <circle
            className="hack-branch-node node-one"
            cx="45"
            cy="30"
            r="7"
          />

          <circle
            className="hack-branch-node node-two"
            cx="150"
            cy="30"
            r="7"
          />

          <circle
            className="hack-branch-node node-three"
            cx="255"
            cy="30"
            r="7"
          />

          <text x="45" y="12">
            01
          </text>

          <text x="150" y="12">
            02
          </text>

          <text x="255" y="12">
            03
          </text>

        </svg>

        <h2>
          Somewhere,
          <br />
          <em>another you.</em>
        </h2>

        <p>
          Creating three possible futures
          and the ordinary moments that
          make them feel alive.
        </p>

        <div className="hack-loading-track">
          <i />
        </div>

        <small className="hack-loading-note">
          THIS MAY TAKE A FEW MINUTES
        </small>

        {onCancel && (
          <button
            type="button"
            className="hack-cancel-button"
            onClick={onCancel}
          >
            Cancel generation
          </button>
        )}

      </div>

    </div>
  );
}

/* =========================================
   HACKATHON DEMO PANEL
========================================= */

export default function HackathonDemo({
  lives,
  settings,
  onOpenArchive,
  disabled = false
}) {
  const inputRef = useRef(null);

  const [status, setStatus] =
    useState("");

  const [error, setError] =
    useState("");

  const [importing, setImporting] =
    useState(false);

  function handleDemo() {
    if (disabled || importing) return;

    setError("");
    setStatus("");

    onOpenArchive(
      getHackathonLives(),
      DEMO_SETTINGS,
      "demo"
    );
  }

  function handleExport() {
    setError("");
    setStatus("");

    try {
      exportArchive(
        lives,
        settings
      );

      setStatus(
        "Your archive export has been prepared."
      );

    } catch (err) {
      setError(err.message);
    }
  }

  async function handleImport(event) {
    const file =
      event.target.files?.[0];

    event.target.value = "";

    if (!file || disabled) return;

    setError("");
    setStatus("");
    setImporting(true);

    try {
      if (file.size > MAX_FILE_SIZE) {
        throw new Error(
          "The archive is larger than 5 MB."
        );
      }

      const text = await file.text();

      let parsed;

      try {
        parsed = JSON.parse(text);
      } catch {
        throw new Error(
          "The selected file is not valid JSON."
        );
      }

      const archive =
        validateArchive(parsed);

      onOpenArchive(
        archive.lives,
        archive.settings,
        "import"
      );

      setStatus(
        "Your archive has been imported."
      );

    } catch (err) {
      setError(
        err.message ||
        "Unable to import this archive."
      );

    } finally {
      setImporting(false);
    }
  }

  return (
    <section
      className="hack-demo-section"
      id="demo"
    >

      <div className="hack-demo-topline">

        <span>
          UNLIVED / LIVE EXPERIENCE
        </span>

        <span>
          NO GENERATION REQUIRED
        </span>

      </div>

      <div className="hack-demo-layout">

        <div className="hack-demo-content">

          <small>
            AN ALTERNATIVE WAY TO BEGIN
          </small>

          <h2>
            Three lives.
            <br />
            <em>One decision.</em>
          </h2>

          <p>
            What if you could explore the
            consequences of leaving, staying,
            or discovering a direction you
            had never considered?
          </p>

          <p>
            Open our prepared experience
            and discover UNLIVED without
            waiting for AI generation.
          </p>

          <button
            type="button"
            className="hack-demo-launch"
            disabled={disabled || importing}
            onClick={handleDemo}
          >

            <span>
              EXPERIENCE UNLIVED
            </span>

            <span>↗</span>

          </button>

          <div className="hack-demo-meta">

            <span>
              <i />
              INSTANT ARCHIVES
            </span>

            <span>
              THREE POSSIBLE FUTURES
            </span>

          </div>

        </div>

        {/* BRANCHING VISUAL */}

        <div className="hack-demo-visual">

          <div className="hack-demo-origin">

            <small>2026</small>

            <strong>You, now.</strong>

          </div>

          <svg
            viewBox="0 0 360 100"
            aria-hidden="true"
          >

            <path d="M180 0V30" />

            <path
              d="M180 30C180 70 60 35 60 100"
              stroke="#b77d86"
            />

            <path
              d="M180 30V100"
              stroke="#9caa8c"
            />

            <path
              d="M180 30C180 70 300 35 300 100"
              stroke="#91a6b3"
            />

          </svg>

          <div className="hack-demo-branches">

            {[
              {
                number: "01",
                city: "Copenhagen",
                title: "Independence"
              },
              {
                number: "02",
                city: "Kraków",
                title: "Belonging"
              },
              {
                number: "03",
                city: "Lisbon",
                title: "Discovery"
              }
            ].map(branch => (
              <div key={branch.number}>

                <small>
                  LIFE {branch.number}
                </small>

                <strong>
                  {branch.city}
                </strong>

                <span>
                  {branch.title}
                </span>

                <small>2031</small>

              </div>
            ))}

          </div>

        </div>

      </div>

      {/* IMPORT / EXPORT */}

      <div className="hack-transfer-panel">

        <div>

          <small>
            PORTABLE FUTURES
          </small>

          <h3>
            Take your archives with you.
          </h3>

          <p>
            Export your current lives
            as a JSON file, or reopen a
            previously exported archive.
          </p>

        </div>

        <div className="hack-transfer-actions">

          <button
            type="button"
            disabled={
              disabled ||
              importing ||
              !lives?.length
            }
            onClick={handleExport}
          >

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
            </svg>

            EXPORT ARCHIVE

          </button>

          <button
            type="button"
            disabled={disabled || importing}
            onClick={() =>
              inputRef.current?.click()
            }
          >

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5" />
            </svg>

            {importing
              ? "IMPORTING..."
              : "IMPORT ARCHIVE"}

          </button>

          <input
            ref={inputRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={handleImport}
          />

        </div>

      </div>

      {status && (
        <p
          className="hack-demo-status"
          role="status"
        >
          {status}
        </p>
      )}

      {error && (
        <p
          className="hack-demo-error"
          role="alert"
        >
          {error}
        </p>
      )}

      <p className="hack-demo-disclaimer">
        Prepared fictional archives.
        Photographs are illustrative.
        No future is being predicted.
      </p>

    </section>
  );
}