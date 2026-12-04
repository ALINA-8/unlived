import { meaningfulConnection, connectionLabel } from "./memoryConnections";
import PhotoCredit from "./PhotoCredit";
import { useState, useEffect, useRef } from "react";
import { SaveFragment } from "./Fragments";

import "./FuturePackage.css";

/* =========================================
   UNLIVED 4.1 — FUTURE PACKAGE
========================================= */

export const hasPhoto = item =>
  typeof item?.image === "string" &&
  !!item.image.trim() &&
  !item.image.includes("photo-unavailable");

/* =========================================
   BARCODE
========================================= */

function Barcode({ id }) {
  const seed = String(id || "001")
    .split("")
    .reduce(
      (sum, char) => sum + char.charCodeAt(0),
      0
    );

  const bars = Array.from(
    { length: 48 },
    (_, index) => ({
      x: index * 3,
      width: 1 + ((seed + index * 7) % 3)
    })
  );

  return (
    <svg
      className="pkg-bars"
      viewBox="0 0 144 42"
      aria-hidden="true"
    >

      {bars.map((bar, index) => (
        <rect
          key={index}
          x={bar.x}
          y="0"
          width={bar.width}
          height="29"
          fill="currentColor"
        />
      ))}

      <text
        x="72"
        y="39"
        textAnchor="middle"
        fontSize="7"
        fill="currentColor"
      >
        {String(seed * 8137).padStart(12, "0")}
      </text>

    </svg>
  );
}

/* =========================================
   MEMORY LINK LABELS
========================================= */

const linkLabels = {
  gallery: "View photograph",
  messages: "Open conversation",
  notes: "Read personal note",
  calendar: "View calendar event",
  places: "Explore this place"
};

const tabAliases = {
  photo: "gallery",
  message: "messages",
  note: "notes",
  place: "places"
};

/* =========================================
   PHYSICAL OBJECT / KEEPSAKE
========================================= */

function Keepsake({
  object,
  archive,
  scenario,
  onNavigate
}) {
  const [open, setOpen] =
    useState(false);

  const [failed, setFailed] =
    useState(false);

  const kind =
    object.kind || "note";

  const physical =
    kind === "physical" ||
    kind === "polaroid";

  /*
    Do not show broken images or empty
    physical objects.
  */

  if (
    physical &&
    (!hasPhoto(object) || failed)
  ) {
    return null;
  }

  /* CONNECT OBJECT TO PHONE MEMORY */

  const rawLinks = Array.isArray(object.links)
    ? object.links
    : object.link
      ? [object.link]
      : [];

  const links = rawLinks
    .filter(Boolean)
    .map(link => ({
      ...link,
      tab: tabAliases[link.tab] || link.tab,
      id:
        link.id ??
        link.itemId ??
        link.artifactId
    }))
    .filter(link => {
      const items = archive?.[link.tab];

      return (
        Array.isArray(items) &&
        items.some(item =>
          String(item.id) === String(link.id) &&
          meaningfulConnection(object, item, link.tab)
        )
      );
    });

  return (
    <div className="pkg-keepsake">

      {/* =====================================
          OBJECT PREVIEW
      ===================================== */}

      <button
        type="button"
        className={"pkg-object pkg-" + kind}
        aria-expanded={open}
        onClick={() =>
          setOpen(value => !value)
        }
      >

        {physical ? (
          <>

            <img
              className="pkg-print"
              src={object.image}
              alt={object.title || "Personal memory"}
              loading="lazy"
              onError={() =>
                setFailed(true)
              }
            />

            <h5>{object.title}</h5>

            <small className="pkg-print-date">
              {object.date}
            </small>

          </>
        ) : (
          <>

            <h5>{object.title}</h5>

            {object.date && (
              <small className="pkg-object-date">
                {object.date}
              </small>
            )}

            {object.content && (
              <div
                className="pkg-object-content"
                style={
                  open
                    ? undefined
                    : {
                        display: "-webkit-box",
                        WebkitLineClamp: 5,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden"
                      }
                }
              >
                {object.content}
              </div>
            )}

            {(kind === "receipt" ||
              kind === "ticket") && (
              <Barcode id={object.id} />
            )}

          </>
        )}

      </button>

      
      {physical && hasPhoto(object) && !failed && (
        <div className="pkg-subtle-credit">
          <PhotoCredit
            item={object}
            compact
          />
        </div>
      )}

      {/* =====================================
          EXPANDED OBJECT
      ===================================== */}

      {open && (
        <div className="pkg-object-detail">

          {(object.meaning ||
            object.description) && (
            <p>
              {object.meaning ||
               object.description}
            </p>
          )}

          

          {/* CONNECTED DIGITAL MEMORIES */}

          {links.map((link, index) => (
            <button
              type="button"
              key={
                link.tab +
                "-" +
                link.id +
                "-" +
                index
              }
              className="pkg-memory-link"
              onClick={() =>
                onNavigate?.(link)
              }
            >

              <span>
                {connectionLabel(link, archive)}
              </span>

              <span>↗</span>

            </button>
          ))}

          {/* SAVE PHYSICAL FRAGMENT */}

          <SaveFragment
            scenario={scenario}
            type={
              kind === "polaroid"
                ? "gallery"
                : "package"
            }
            item={object}
          />

        </div>
      )}

    </div>
  );
}

/* =========================================
   MAIN PACKAGE COMPONENT
========================================= */

export default function FuturePackage({
  data,
  location,
  archive,
  scenario,
  onNavigate
}) {
  const [opened, setOpened] =
    useState(false);

  const [opening, setOpening] =
    useState(false);

  const [letterOpen, setLetterOpen] =
    useState(false);

  const openingTimer =
    useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(openingTimer.current);
    };
  }, []);

  /* =========================================
     EMPTY STATE
  ========================================= */

  if (!data) {
    return (
      <div className="pkg-empty">
        No correspondence has arrived yet.
      </div>
    );
  }

  const packageDate =
    data.date ||
    archive?.date ||
    "";

  const packageLocation =
    location ||
    archive?.location ||
    "Somewhere in the future";

  const fragmentScenario = scenario
    ? {
        ...scenario,
        archive: scenario.archive || archive
      }
    : null;

  /* =========================================
     LETTER AS A SAVABLE FRAGMENT
  ========================================= */

  const letterText =
    typeof data.letter === "string"
      ? data.letter
      : data.letter?.content || "";

  const letterFragment = {
    id: "future-letter",
    title: "A letter from another you",
    date: packageDate,
    content: letterText
  };

  /* =========================================
     PACKAGE CONTENTS
  ========================================= */

  const objects = (
    Array.isArray(data.objects)
      ? data.objects
      : []
  ).filter(object => {
    if (!object) return false;

    const physical =
      object.kind === "physical" ||
      object.kind === "polaroid";

    return !physical || hasPhoto(object);
  });

  const prints = (
    Array.isArray(data.polaroids)
      ? data.polaroids
      : []
  )
    .filter(hasPhoto)
    .map((photo, index) => ({
      ...photo,

      id: "print-" + (photo.id ?? index),

      kind: "polaroid",

      title:
        photo.title ||
        "A moment from another life",

      date:
        photo.date ||
        packageDate,

      meaning:
        photo.meaning ||
        photo.description ||
        ""
    }));

  const allObjects = [
    ...objects,
    ...prints
  ];

  /* =========================================
     OPENING ANIMATION
  ========================================= */

  function openPackage() {
    if (opening || opened) return;

    const reducedMotion =
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

    if (reducedMotion) {
      setOpened(true);
      return;
    }

    setOpening(true);

    openingTimer.current = setTimeout(() => {
      setOpened(true);
      setOpening(false);
    }, 750);
  }

  function closePackage() {
    clearTimeout(openingTimer.current);

    setOpened(false);
    setOpening(false);
    setLetterOpen(false);
  }

  /* =========================================
     PACKAGE INTERFACE
  ========================================= */

  return (
    <div className="pkg-section">

      {/* LOCAL OPENING ANIMATION */}

      <style>{`
        .pkg-envelope.is-opening {
          pointer-events: none;
        }

        .pkg-envelope.is-opening
        .pkg-envelope-paper {
          animation:
            unlivedEnvelopeOpening
            .75s ease-in-out both;
        }

        .pkg-envelope.is-opening
        .pkg-envelope-fold {
          transform-origin: top center;

          animation:
            unlivedEnvelopeFold
            .65s .1s ease-in-out both;
        }

        .pkg-envelope.is-opening
        .pkg-seal {
          animation:
            unlivedWaxOpening
            .45s ease-in-out both;
        }

        @keyframes unlivedEnvelopeOpening {
          0% {
            transform: translateY(0);
            opacity: 1;
          }

          40% {
            transform: translateY(-6px);
            opacity: 1;
          }

          100% {
            transform:
              translateY(-15px)
              scale(.98);

            opacity: 0;
          }
        }

        @keyframes unlivedEnvelopeFold {
          from {
            transform: rotateX(0deg);
          }

          to {
            transform: rotateX(155deg);
          }
        }

        @keyframes unlivedWaxOpening {
          0% {
            transform:
              translate(-50%, -50%)
              rotate(-8deg)
              scale(1);

            opacity: 1;
          }

          40% {
            transform:
              translate(-50%, -50%)
              rotate(12deg)
              scale(1.12);

            opacity: 1;
          }

          100% {
            transform:
              translate(-50%, -30%)
              rotate(30deg)
              scale(.6);

            opacity: 0;
          }
        }

        .pkg-objects-heading {
          margin: 28px 0 0;

          padding-bottom: 12px;

          border-bottom:
            1px solid #a89479;

          color: #746252;

          font-size: 9px;
          letter-spacing: 1.5px;
        }

        .pkg-object-detail .fragment-save,
        .pkg-letter .fragment-save {
          margin-top: 15px;
        }

        .pkg-letter-date {
          display: block;

          margin-bottom: 18px;

          color: #9b826d;

          font-size: 10px;
          letter-spacing: .8px;
        }

        .pkg-letter-greeting {
          margin: 0 0 15px;

          color: #80505a;

          font-family: Georgia, serif;
          font-size: 22px;
          font-style: italic;
          font-weight: 400;
        }

        .pkg-no-objects {
          padding: 15px 0;

          color: #746252;

          font-size: 12px;
          line-height: 1.6;
        }
      `}</style>

      {/* =====================================
          CLOSED ENVELOPE
      ===================================== */}

      {!opened ? (
        <button
          type="button"
          className={
            "pkg-envelope" +
            (opening ? " is-opening" : "")
          }
          onClick={openPackage}
          disabled={opening}
          aria-label="Open package from the future"
          aria-busy={opening}
        >

          <div className="pkg-envelope-paper">

            <div className="pkg-envelope-fold" />

            <div className="pkg-address">

              <small>TO</small>

              <strong>My past self</strong>

              <small>FROM</small>

              <span>{packageLocation}</span>

              <span>{packageDate}</span>

            </div>

            <div className="pkg-seal">
              U
            </div>

            <div className="pkg-postmark">

              <span>UNLIVED</span>

              <span>001</span>

            </div>

          </div>

          <span className="pkg-open-button">

            {opening
              ? "OPENING CORRESPONDENCE…"
              : "BREAK THE SEAL & OPEN"}

          </span>

        </button>
      ) : (

        /* =====================================
           OPENED PACKAGE
        ===================================== */

        <div className="pkg-reveal">

          <div className="pkg-open-heading">

            <div>

              <h4>
                {data.title ||
                 "From another life"}
              </h4>

              <small
                style={{
                  display: "block",
                  marginTop: "8px",
                  color: "#958171",
                  fontSize: "10px"
                }}
              >
                {packageLocation}
                {" · "}
                {packageDate}
              </small>

            </div>

            <button
              type="button"
              className="pkg-link"
              onClick={closePackage}
            >
              Close ×
            </button>

          </div>

          {/* =================================
              MEMORY BOX
          ================================= */}

          <div className="pkg-memory-box">

            {/* ===============================
                PERSONAL LETTER
            =============================== */}

            {letterText && (
              <>

                <button
                  type="button"
                  className="pkg-letter-preview"
                  aria-expanded={letterOpen}
                  onClick={() =>
                    setLetterOpen(
                      value => !value
                    )
                  }
                >

                  <span className="pkg-letter-symbol">
                    ✉
                  </span>

                  <div>

                    <strong>
                      A letter to my past self
                    </strong>

                    <span>
                      PERSONAL CORRESPONDENCE
                    </span>

                  </div>

                  <span>
                    {letterOpen ? "−" : "+"}
                  </span>

                </button>

                {letterOpen && (
                  <article className="pkg-letter">

                    <small className="pkg-letter-date">
                      {packageLocation}
                      {" · "}
                      {packageDate}
                    </small>

                    <div className="pkg-letter-body">
                      {letterText}
                    </div>

                    {/* SAVE LETTER */}

                    <SaveFragment
                      scenario={fragmentScenario}
                      type="letter"
                      item={letterFragment}
                    />

                  </article>
                )}

              </>
            )}

            {/* ===============================
                PERSONAL OBJECTS
            =============================== */}

            {allObjects.length > 0 ? (
              <>

                <div className="pkg-objects-heading">
                  OBJECTS FROM ANOTHER EVERYDAY LIFE
                </div>

                <div className="pkg-objects">

                  {allObjects.map((object, index) => (
                    <Keepsake
                      key={
                        object.kind +
                        "-" +
                        (object.id ?? index) +
                        "-" +
                        index
                      }
                      object={object}
                      archive={archive}
                      scenario={fragmentScenario}
                      onNavigate={onNavigate}
                    />
                  ))}

                </div>

              </>
            ) : (
              <p className="pkg-no-objects">
                No additional objects are
                available in this package.
              </p>
            )}

          </div>

          <p className="pkg-disclaimer">
            IMAGINED CORRESPONDENCE
            {" · "}
            ONE POSSIBLE FUTURE
            {" · "}
            NOT A PREDICTION
          </p>

        </div>
      )}

    </div>
  );
}