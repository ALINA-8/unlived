import { syncPersistentPhotos } from "../persistentPhotos";
import { useState, useEffect } from "react";
import "./SavedLives.css";

const STORAGE_KEY = "unlived-saved-lives-v1";
const MAX_ARCHIVES = 10;

/* =========================================
   LOCAL STORAGE
========================================= */

function readLibrary() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "{}"
    );

    return {
      sessions: Array.isArray(data.sessions)
        ? data.sessions.filter(
            session =>
              session &&
              Array.isArray(session.lives) &&
              session.lives.length > 0
          )
        : [],

      activeId: data.activeId || null
    };

  } catch {
    return {
      sessions: [],
      activeId: null
    };
  }
}

function createId() {
  return (
    globalThis.crypto?.randomUUID?.() ||
    Date.now().toString(36) +
      Math.random().toString(36).slice(2)
  );
}

/* =========================================
   ARCHIVE LIBRARY HOOK
========================================= */

export function useSavedLives() {
  const [library, setLibrary] =
    useState(readLibrary);

  const [storageError, setStorageError] =
    useState(false);

  const activeSession =
    library.sessions.find(
      session =>
        session.id === library.activeId
    ) || null;

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(library)
      );

      setStorageError(false);

    } catch {
      setStorageError(true);
    }
  }, [library]);

  useEffect(() => {
    syncPersistentPhotos(library.sessions);
  }, [library.sessions]);

  /* SAVE GENERATED LIVES */

  function saveSession(lives, settings = {}) {
    if (
      !Array.isArray(lives) ||
      lives.length === 0
    ) {
      return null;
    }

    const title =
      settings.explorationMode === "decision"
        ? settings.decision
        : settings.interests;

    const session = {
      id: createId(),

      title:
        String(title || "").trim().slice(0, 120) ||
        "An unexplored future",

      createdAt: new Date().toISOString(),

      settings: {
        explorationMode:
          settings.explorationMode || "decision",

        decision:
          settings.decision || "",

        firstOption:
          settings.firstOption || "",

        secondOption:
          settings.secondOption || "",

        interests:
          settings.interests || "",

        horizonMonths:
          settings.horizonMonths || 12
      },

      lives
    };

    setLibrary(previous => ({
      sessions: [
        session,
        ...previous.sessions
      ].slice(0, MAX_ARCHIVES),

      activeId: session.id
    }));

    return session;
  }

  /* RESTORE A PREVIOUS SESSION */

  function activateSession(id) {
    const session =
      library.sessions.find(
        item => item.id === id
      );

    if (!session) return null;

    setLibrary(previous => ({
      ...previous,
      activeId: id
    }));

    return session;
  }

  /* RETURN TO DEMO ARCHIVES */

  function deactivateSession() {
    setLibrary(previous => ({
      ...previous,
      activeId: null
    }));
  }

  /* RENAME SESSION */

  function renameSession(id, title) {
    const name = String(title || "")
      .trim()
      .slice(0, 120);

    if (!name) return;

    setLibrary(previous => ({
      ...previous,

      sessions: previous.sessions.map(
        session =>
          session.id === id
            ? {
                ...session,
                title: name
              }
            : session
      )
    }));
  }

  /* DELETE SESSION */

  function deleteSession(id) {
    setLibrary(previous => ({
      sessions: previous.sessions.filter(
        session => session.id !== id
      ),

      activeId:
        previous.activeId === id
          ? null
          : previous.activeId
    }));
  }

  /* CLEAR LIBRARY */

  function clearLibrary() {
    setLibrary({
      sessions: [],
      activeId: null
    });
  }

  return {
    sessions: library.sessions,

    activeId: library.activeId,

    activeSession,

    storageError,

    saveSession,

    activateSession,

    deactivateSession,

    renameSession,

    deleteSession,

    clearLibrary
  };
}

/* =========================================
   FORMAT HELPERS
========================================= */

function formatDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function formatHorizon(months) {
  const value = Number(months) || 12;

  if (value < 12) {
    return `${value} months ahead`;
  }

  if (value === 12) {
    return "1 year ahead";
  }

  if (value % 12 === 0) {
    return `${value / 12} years ahead`;
  }

  return `${value} months ahead`;
}

function getLifeImage(life) {
  const candidates = [
    life.image,
    ...(life.archive?.gallery || [])
      .map(photo => photo.image)
  ];

  return candidates.find(
    image =>
      typeof image === "string" &&
      image.trim() &&
      !image.includes("photo-unavailable")
  ) || "";
}

/* =========================================
   ICONS
========================================= */

function LibraryIcon({ name }) {
  const icons = {
    archive: (
      <>
        <rect
          x="3"
          y="3"
          width="18"
          height="5"
          rx="1"
        />

        <path d="M5 8v12h14V8M9 12h6" />
      </>
    ),

    edit: (
      <>
        <path d="m14 5 5 5M4 20l4-1L20 7l-4-4L4 15Z" />
      </>
    ),

    trash: (
      <>
        <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />
      </>
    ),

    arrow: (
      <path d="M5 19 19 5M8 5h11v11" />
    ),

    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 6v6l4 2" />
      </>
    ),

    folder: (
      <path d="M3 5h7l3 3h8v12H3Z" />
    )
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

/* =========================================
   LIFE PREVIEW
========================================= */

function LifePreview({ life, index }) {
  const [failed, setFailed] =
    useState(false);

  const image = getLifeImage(life);

  const colors = [
    "#80505a",
    "#626e5b",
    "#687e8b"
  ];

  return (
    <div
      className="saved-life-preview"
      style={{
        "--saved-life-color":
          colors[index % colors.length]
      }}
    >

      {image && !failed && (
        <img
          src={image}
          alt=""
          loading="lazy"
          onError={() =>
            setFailed(true)
          }
        />
      )}

      <div className="saved-life-shade" />

      <div className="saved-life-caption">

        <small>
          LIFE 0{index + 1}
        </small>

        <strong>
          {life.title}
        </strong>

        <span>
          {life.archive?.location ||
           life.subtitle ||
           "A possible future"}
        </span>

      </div>

    </div>
  );
}

/* =========================================
   SAVED SESSION CARD
========================================= */

function SessionCard({
  session,
  active,
  disabled,
  onRestore,
  onRename,
  onDelete
}) {
  const [editing, setEditing] =
    useState(false);

  const [name, setName] =
    useState(session.title);

  function submitName(event) {
    event.preventDefault();

    if (!name.trim()) return;

    onRename(session.id, name);

    setEditing(false);
  }

  function handleDelete() {
    const confirmed = window.confirm(
      "Delete this saved archive? " +
      "Your separately saved fragments " +
      "and reflections will remain."
    );

    if (confirmed) {
      onDelete(session.id);
    }
  }

  return (
    <article
      className={
        "saved-session-card" +
        (active ? " is-active" : "")
      }
    >

      {/* CARD HEADER */}

      <div className="saved-session-top">

        <span>
          ARCHIVE / {session.id.slice(0, 8).toUpperCase()}
        </span>

        {active && (
          <span className="saved-active-label">
            <i />
            CURRENTLY OPEN
          </span>
        )}

      </div>

      {/* TITLE */}

      {editing ? (
        <form
          className="saved-rename-form"
          onSubmit={submitName}
        >

          <input
            value={name}
            onChange={event =>
              setName(event.target.value)
            }
            maxLength={120}
            aria-label="Archive name"
            autoFocus
            required
          />

          <button type="submit">
            Save
          </button>

          <button
            type="button"
            onClick={() =>
              setEditing(false)
            }
          >
            Cancel
          </button>

        </form>
      ) : (
        <h3>{session.title}</h3>
      )}

      {/* METADATA */}

      <div className="saved-session-meta">

        <span>
          <LibraryIcon name="clock" />

          {formatDate(session.createdAt)}
        </span>

        <span>
          {formatHorizon(
            session.settings?.horizonMonths
          )}
        </span>

        <span>
          {session.lives.length} possible lives
        </span>

      </div>

      {/* THREE LIFE PREVIEWS */}

      <div className="saved-life-grid">

        {session.lives.map((life, index) => (
          <LifePreview
            key={`${life.id}-${index}`}
            life={life}
            index={index}
          />
        ))}

      </div>

      {/* ORIGINAL DECISION */}

      {session.settings?.explorationMode ===
        "decision" && (
          <div className="saved-decision">

            <small>THE ORIGINAL CROSSROADS</small>

            <div>

              <span>
                {session.settings.firstOption}
              </span>

              <i>OR</i>

              <span>
                {session.settings.secondOption}
              </span>

            </div>

          </div>
        )}

      {/* ACTIONS */}

      <div className="saved-session-actions">

        <button
          type="button"
          className="saved-restore-button"
          disabled={disabled}
          onClick={() =>
            onRestore(session.id)
          }
        >

          {active
            ? "RETURN TO ARCHIVE"
            : "REOPEN THESE LIVES"}

          <LibraryIcon name="arrow" />

        </button>

        <div className="saved-secondary-actions">

          <button
            type="button"
            aria-label="Rename archive"
            title="Rename archive"
            disabled={disabled}
            onClick={() => {
              setName(session.title);
              setEditing(true);
            }}
          >
            <LibraryIcon name="edit" />
          </button>

          <button
            type="button"
            aria-label="Delete archive"
            title="Delete archive"
            disabled={disabled}
            onClick={handleDelete}
          >
            <LibraryIcon name="trash" />
          </button>

        </div>

      </div>

    </article>
  );
}

/* =========================================
   MAIN LIBRARY COMPONENT
========================================= */

export default function SavedLives({
  library,
  onRestore,
  onDemo,
  onDelete,
  onClear,
  disabled = false
}) {
  const [expanded, setExpanded] =
    useState(true);

  const [search, setSearch] =
    useState("");

  const sessions =
    library.sessions || [];

  const query =
    search.trim().toLowerCase();

  const filtered = sessions.filter(
    session =>
      !query ||
      [
        session.title,

        ...session.lives.map(
          life =>
            [
              life.title,
              life.archive?.location,
              life.subtitle
            ].join(" ")
        )
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
  );

  function handleClear() {
    if (
      window.confirm(
        "Delete all saved life archives? " +
        "Your fragments and reflections " +
        "will not be deleted."
      )
    ) {
      onClear();
    }
  }

  return (
    <section
      className="saved-lives-section"
      id="saved-lives"
    >

      {/* SECTION HEADER */}

      <div className="saved-lives-topline">

        <span>
          UNLIVED / PERSONAL ARCHIVE
        </span>

        <span>
          STORED ON THIS DEVICE
        </span>

      </div>

      <div className="saved-lives-heading">

        <div>

          <small>
            THE FUTURES YOU HAVE EXPLORED
          </small>

          <h2>
            Your unlived
            <br />
            <em>lives.</em>
          </h2>

        </div>

        <p>
          Every exploration leaves a trace.
          Return to the futures you imagined,
          revisit their ordinary moments
          and discover something new.
        </p>

      </div>

      {/* LIBRARY SUMMARY */}

      <div className="saved-library-summary">

        <div className="saved-library-symbol">
          <LibraryIcon name="archive" />
        </div>

        <div className="saved-library-stat">

          <strong>
            {String(sessions.length)
              .padStart(2, "0")}
          </strong>

          <span>
            SAVED ARCHIVES
          </span>

        </div>

        <div className="saved-library-stat">

          <strong>
            {String(
              sessions.reduce(
                (sum, session) =>
                  sum + session.lives.length,
                0
              )
            ).padStart(2, "0")}
          </strong>

          <span>
            POSSIBLE LIVES
          </span>

        </div>

        <button
          type="button"
          className="saved-collapse-button"
          aria-expanded={expanded}
          onClick={() =>
            setExpanded(value => !value)
          }
        >
          {expanded
            ? "COLLAPSE −"
            : "OPEN LIBRARY +"}
        </button>

      </div>

      {/* STORAGE ERROR */}

      {library.storageError && (
        <div
          className="saved-storage-warning"
          role="alert"
        >
          Your browser could not save
          these archives. They are available
          during this session but may be lost
          when you reload the page.
        </div>
      )}

      {expanded && (
        <div className="saved-library-content">

          {sessions.length === 0 ? (

            /* EMPTY LIBRARY */

            <div className="saved-library-empty">

              <LibraryIcon name="folder" />

              <h3>
                Futures waiting to be imagined.
              </h3>

              <p>
                Your generated lives will
                automatically appear here.
                Revisit them whenever you want,
                without generating them again.
              </p>

              <a href="#create">
                CREATE YOUR FIRST FUTURE ↗
              </a>

            </div>

          ) : (
            <>

              {/* SEARCH AND CLEAR */}

              <div className="saved-library-toolbar">

                <input
                  type="search"
                  placeholder="Find a saved future..."
                  aria-label="Search saved archives"
                  value={search}
                  onChange={event =>
                    setSearch(event.target.value)
                  }
                />

                <button
                  type="button"
                  disabled={disabled}
                  onClick={handleClear}
                >
                  Clear library
                </button>

              </div>

              {/* SESSION CARDS */}

              <div className="saved-session-grid">

                {filtered.map(session => (
                  <SessionCard
                    key={session.id}
                    session={session}
                    active={
                      library.activeId === session.id
                    }
                    disabled={disabled}
                    onRestore={onRestore}
                    onRename={library.renameSession}
                    onDelete={onDelete}
                  />
                ))}

              </div>

              {filtered.length === 0 && (
                <p className="saved-no-results">
                  No saved futures match your search.
                </p>
              )}

            </>
          )}

          {/* LIBRARY FOOTER */}

          <div className="saved-library-footer">

            <div>

              <span>
                {sessions.length} / {MAX_ARCHIVES}
                {" "}ARCHIVES STORED
              </span>

              <p>
                Your latest ten explorations
                are stored locally in this browser.
                Older archives are replaced when
                the library is full.
              </p>

            </div>

            <button
              type="button"
              className="saved-demo-button"
              disabled={disabled}
              onClick={onDemo}
            >
              EXPLORE DEMO LIVES ↗
            </button>

          </div>

        </div>
      )}

    </section>
  );
}