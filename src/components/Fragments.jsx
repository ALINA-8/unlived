import {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";

import "./Fragments.css";

const FragmentsContext = createContext(null);

const STORAGE_KEY = "unlived-fragments-v1";

const typeLabels = {
  gallery: "Photograph",
  messages: "Conversation",
  notes: "Personal note",
  calendar: "Event",
  places: "Place",
  package: "Keepsake",
  letter: "Letter"
};

function readFragments() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function getFragmentKey(scenario, type, item) {
  return JSON.stringify([
    scenario.id,
    scenario.title,
    scenario.archive?.date || "",
    type,
    item.id ?? item.title ?? item.name ?? item.person,
    item.content ||
      item.description ||
      item.detail ||
      item.messages?.[0]?.text ||
      item.image ||
      ""
  ]);
}

function getFragmentText(type, item) {
  if (type === "messages") {
    return (item.messages || [])
      .map(message => {
        const person =
          message.from === "me"
            ? "You"
            : item.person || "Them";

        return `${person}: ${message.text}`;
      })
      .join("\n\n");
  }

  if (type === "calendar") {
    return [
      item.day,
      item.month,
      item.time,
      item.type
    ]
      .filter(Boolean)
      .join(" · ");
  }

  return (
    item.content ||
    item.description ||
    item.meaning ||
    item.detail ||
    ""
  );
}

/* ==========================
   BOOKMARK ICON
========================== */

function BookmarkIcon({ filled = false }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z" />
    </svg>
  );
}

/* ==========================
   FRAGMENT PROVIDER
========================== */

export function FragmentsProvider({ children }) {
  const [fragments, setFragments] =
    useState(readFragments);

  const [notification, setNotification] =
    useState("");

  const [storageError, setStorageError] =
    useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(fragments)
      );

      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }, [fragments]);

  useEffect(() => {
    if (!notification) return;

    const timeout = setTimeout(() => {
      setNotification("");
    }, 2600);

    return () => clearTimeout(timeout);
  }, [notification]);

  function isSaved(scenario, type, item) {
    const key = getFragmentKey(
      scenario,
      type,
      item
    );

    return fragments.some(
      fragment => fragment.key === key
    );
  }

  function toggleFragment(scenario, type, item) {
    const key = getFragmentKey(
      scenario,
      type,
      item
    );

    if (isSaved(scenario, type, item)) {
      setFragments(previous =>
        previous.filter(
          fragment => fragment.key !== key
        )
      );

      setNotification("Fragment removed");
      return;
    }

    const fragment = {
      key,

      scenarioId: scenario.id,
      scenarioTitle: scenario.title,

      location:
        scenario.archive?.location || "",

      type,

      title:
        item.title ||
        item.name ||
        item.person ||
        "Untitled memory",

      date:
        item.date ||
        item.time ||
        scenario.archive?.date ||
        "",

      image:
        typeof item.image === "string" &&
        !item.image.includes("photo-unavailable")
          ? item.image
          : "",

      text: getFragmentText(type, item),

      emotions: [],
      reactionNote: "",
      savedAt: new Date().toISOString()
    };

    setFragments(previous => {
      if (
        previous.some(
          saved => saved.key === key
        )
      ) {
        return previous;
      }

      return [...previous, fragment];
    });

    setNotification("A fragment worth keeping");
  }

  function removeFragment(key) {
    setFragments(previous =>
      previous.filter(
        fragment => fragment.key !== key
      )
    );

    setNotification("Fragment removed");
  }

  function clearFragments() {
    setFragments([]);
    setNotification("Collection cleared");
  }

  return (
    <FragmentsContext.Provider
      value={{
        fragments,
        isSaved,
        toggleFragment,
        removeFragment,
        clearFragments,
        storageError
      }}
    >

      {children}

      {notification && (
        <div
          className="fragment-toast"
          role="status"
        >
          <BookmarkIcon filled />

          <div>
            <strong>{notification}</strong>

            <small>
              FRAGMENTS OF A FUTURE
            </small>
          </div>
        </div>
      )}

    </FragmentsContext.Provider>
  );
}

export function useFragments() {
  return useContext(FragmentsContext);
}

/* ==========================
   SAVE BUTTON
========================== */

export function SaveFragment({
  scenario,
  type,
  item,
  compact = false
}) {
  const context = useFragments();

  if (!context || !scenario || !item) {
    return null;
  }

  const saved = context.isSaved(
    scenario,
    type,
    item
  );

  return (
    <button
      type="button"
      className={
        "fragment-save" +
        (saved ? " is-saved" : "") +
        (compact ? " is-compact" : "")
      }
      aria-pressed={saved}
      aria-label={
        saved
          ? "Remove saved fragment"
          : "Keep this fragment"
      }
      onClick={event => {
        event.stopPropagation();

        context.toggleFragment(
          scenario,
          type,
          item
        );
      }}
    >

      <BookmarkIcon filled={saved} />

      {!compact && (
        <span>
          {saved
            ? "Fragment kept"
            : "Keep this fragment"}
        </span>
      )}

    </button>
  );
}

/* ==========================
   FRAGMENT CARD
========================== */

function FragmentCard({
  fragment,
  onRemove
}) {
  const [expanded, setExpanded] =
    useState(false);

  const [imageFailed, setImageFailed] =
    useState(false);

  return (
    <article className="fragment-card">

      {fragment.image && !imageFailed ? (
        <div className="fragment-image">

          <img
            src={fragment.image}
            alt={fragment.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />

        </div>
      ) : (
        <div
          className={
            "fragment-symbol fragment-symbol-" +
            fragment.type
          }
        >
          {fragment.type === "messages"
            ? "“"
            : fragment.type === "notes"
              ? "✎"
              : fragment.type === "places"
                ? "⌖"
                : fragment.type === "calendar"
                  ? "◷"
                  : fragment.type === "letter"
                    ? "✉"
                    : "◇"}
        </div>
      )}

      <div className="fragment-card-content">

        <div className="fragment-card-meta">

          <span>
            {typeLabels[fragment.type] ||
             "Memory"}
          </span>

          <button
            type="button"
            className="fragment-remove"
            onClick={onRemove}
            aria-label="Remove fragment"
            title="Remove fragment"
          >
            <BookmarkIcon filled />
          </button>

        </div>

        <h3>{fragment.title}</h3>

        <p className="fragment-origin">
          {fragment.scenarioTitle}
          {fragment.location &&
            ` · ${fragment.location}`}
        </p>

        {fragment.date && (
          <small className="fragment-date">
            {fragment.date}
          </small>
        )}

        {fragment.text && (
          <>

            <p
              className={
                "fragment-excerpt" +
                (expanded
                  ? " is-expanded"
                  : "")
              }
            >
              {fragment.text}
            </p>

            {fragment.text.length > 100 && (
              <button
                type="button"
                className="fragment-read"
                onClick={() =>
                  setExpanded(value => !value)
                }
              >
                {expanded
                  ? "Show less"
                  : "Read memory"}
                {" "}
                {expanded ? "−" : "↗"}
              </button>
            )}

          </>
        )}

      </div>

    </article>
  );
}

/* ==========================
   COLLECTION SECTION
========================== */

export default function Fragments() {
  const context = useFragments();

  const [filter, setFilter] =
    useState("all");

  const [confirmClear, setConfirmClear] =
    useState(false);

  if (!context) return null;

  const {
    fragments,
    removeFragment,
    clearFragments,
    storageError
  } = context;

  const types = [
    ...new Set(
      fragments.map(fragment => fragment.type)
    )
  ];

  const lifeCount = new Set(
    fragments.map(fragment =>
      JSON.stringify([
        fragment.scenarioId,
        fragment.scenarioTitle,
        fragment.location
      ])
    )
  ).size;

  const visible = fragments
    .filter(fragment =>
      filter === "all" ||
      fragment.type === filter
    )
    .slice()
    .reverse();

  return (
    <section
      className="fragments-section"
      id="fragments"
    >

      <div className="fragments-topline">

        <span>
          PERSONAL COLLECTION / UNLIVED
        </span>

        <span>
          MOMENTS WORTH KEEPING
        </span>

      </div>

      <div className="fragments-heading">

        <div>

          <small>
            NOT EVERYTHING HAS TO BE LEFT BEHIND
          </small>

          <h2>
            Fragments of
            <br />
            <em>a future.</em>
          </h2>

        </div>

        <p>
          Some moments stay with you,
          even from lives you never lived.
          Keep the pieces that mean something
          to you.
        </p>

      </div>

      <div className="fragments-toolbar">

        <div className="fragments-count">

          <strong>
            {String(fragments.length)
              .padStart(2, "0")}
          </strong>

          <span>
            {fragments.length === 1
              ? "FRAGMENT"
              : "FRAGMENTS"}

            {" · "}

            {lifeCount}

            {" "}

            {lifeCount === 1
              ? "LIFE"
              : "LIVES"}
          </span>

        </div>

        {fragments.length > 0 && (
          <button
            type="button"
            className="fragments-clear"
            onClick={() =>
              setConfirmClear(true)
            }
          >
            Clear collection
          </button>
        )}

      </div>

      {storageError && (
        <p className="fragments-warning">
          Your browser could not save this
          collection. Your fragments may be
          lost when you close the page.
        </p>
      )}

      {confirmClear && (
        <div className="fragments-confirm">

          <p>
            Remove all saved fragments?
          </p>

          <button
            type="button"
            onClick={() => {
              clearFragments();
              setConfirmClear(false);
              setFilter("all");
            }}
          >
            Clear all
          </button>

          <button
            type="button"
            onClick={() =>
              setConfirmClear(false)
            }
          >
            Cancel
          </button>

        </div>
      )}

      {fragments.length === 0 ? (
        <div className="fragments-empty">

          <BookmarkIcon />

          <h3>
            Nothing kept. Yet.
          </h3>

          <p>
            Explore your possible lives and
            save the moments that make you
            feel something.
          </p>

          <a href="#possibilities">
            EXPLORE YOUR LIVES ↗
          </a>

        </div>
      ) : (
        <>

          <div className="fragments-filters">

            <button
              type="button"
              className={
                filter === "all"
                  ? "active"
                  : ""
              }
              onClick={() =>
                setFilter("all")
              }
            >
              All fragments
            </button>

            {types.map(type => (
              <button
                type="button"
                key={type}
                className={
                  filter === type
                    ? "active"
                    : ""
                }
                onClick={() =>
                  setFilter(type)
                }
              >
                {typeLabels[type] || type}
              </button>
            ))}

          </div>

          <div className="fragments-grid">

            {visible.map(fragment => (
              <FragmentCard
                key={fragment.key}
                fragment={fragment}
                onRemove={() => {
                  removeFragment(fragment.key);
                  setFilter("all");
                }}
              />
            ))}

          </div>

        </>
      )}

      <div className="fragments-footer">

        <span>
          YOUR COLLECTION BELONGS TO YOU
        </span>

        <span>
          SAVED ON THIS DEVICE
        </span>

      </div>

    </section>
  );
}

/* ==========================
   FLOATING COLLECTION BUTTON
========================== */

export function FragmentsShortcut() {
  const context = useFragments();

  if (!context) return null;

  return (
    <a
      className="fragments-shortcut"
      href="#fragments"
      aria-label="Open saved fragments"
    >

      <BookmarkIcon
        filled={context.fragments.length > 0}
      />

      <span>Fragments</span>

      <strong>
        {context.fragments.length}
      </strong>

    </a>
  );
}