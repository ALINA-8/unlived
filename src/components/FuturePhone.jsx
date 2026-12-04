import PhoneGallery from "./PhoneGallery";
import PhotoCredit from "./PhotoCredit";
import { useState } from "react";
import { DayApp } from "./PhoneExperiences";
import FictionalMap from "./FictionalMap";
import { WalletApp, WeatherApp } from "./PhoneUtilities";
import FuturePackage, { hasPhoto } from "./FuturePackage";
import { SaveFragment } from "./Fragments";

import "./FuturePhone.css";
import "./FuturePhone34.css";

const apps = [
  ["gallery", "Photos"],
  ["messages", "Messages"],
  ["notes", "Notes"],
  ["calendar", "Calendar"],
  ["places", "Places"],
  ["timeline", "Timeline"],
  ["day", "My day"],
  ["wallet", "Wallet"],
  ["weather", "Weather"]
];

const paths = {
  gallery: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <circle cx="8" cy="8" r="2" />
      <path d="m3 17 6-6 4 4 3-3 5 5" />
    </>
  ),

  messages: (
    <path d="M21 11a9 8 0 0 1-9 8H8l-5 3 1-7a9 8 0 1 1 17-4Z" />
  ),

  notes: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </>
  ),

  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M7 2v6M17 2v6M3 10h18M8 14h2M14 14h2M8 17h2" />
    </>
  ),

  places: (
    <>
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ),

  timeline: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6v6l4 2" />
    </>
  ),

  day: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2" />
    </>
  ),

  wallet: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M3 9h18M15 15h3" />
    </>
  ),

  weather: (
    <>
      <path d="M7 18h11a4 4 0 0 0 0-8 6 6 0 0 0-11-2 5 5 0 0 0 0 10Z" />
      <path d="M4 3v2M1 7h2" />
    </>
  ),

  continue: (
    <path d="M5 19 19 5M8 5h11v11" />
  )
};

function Icon({ id }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[id]}
    </svg>
  );
}

const months = [
  "JAN", "FEB", "MAR", "APR",
  "MAY", "JUN", "JUL", "AUG",
  "SEP", "OCT", "NOV", "DEC"
];

/* =========================================
   CALENDAR
========================================= */

export function PhoneCalendar({
  archive,
  onOpen
}) {
  const year =
    Number(
      String(archive.date || "")
        .match(/\b\d{4}\b/)?.[0]
    ) || new Date().getFullYear();

  const calendar = archive.calendar || [];

  const monthFromDate = months.findIndex(
    month =>
      String(archive.date || "")
        .toUpperCase()
        .includes(month)
  );

  const monthFromEvent = months.indexOf(
    String(calendar[0]?.month || "")
      .toUpperCase()
      .slice(0, 3)
  );

  const initial =
    monthFromDate >= 0
      ? monthFromDate
      : monthFromEvent >= 0
        ? monthFromEvent
        : new Date().getMonth();

  const [offset, setOffset] =
    useState(0);

  const [selected, setSelected] =
    useState(null);

  const date = new Date(
    year,
    initial + offset,
    1
  );

  const m = date.getMonth();
  const y = date.getFullYear();

  const start = (date.getDay() + 6) % 7;

  const count =
    new Date(y, m + 1, 0).getDate();

  const events = calendar
    .filter(event =>
      String(event.month || "")
        .toUpperCase()
        .slice(0, 3) === months[m] &&
      Number(event.year || year) === y
    )
    .sort((a, b) =>
      Number(a.day) - Number(b.day) ||
      String(a.time).localeCompare(
        String(b.time)
      )
    );

  const visible =
    selected === null
      ? events
      : events.filter(
          event =>
            Number(event.day) === selected
        );

  return (
    <div className="fp-calendar">

      <div className="fp-month">

        <button
          aria-label="Previous month"
          onClick={() => {
            setOffset(value => value - 1);
            setSelected(null);
          }}
        >
          ‹
        </button>

        <strong>
          {date.toLocaleDateString("en", {
            month: "long",
            year: "numeric"
          })}
        </strong>

        <button
          aria-label="Next month"
          onClick={() => {
            setOffset(value => value + 1);
            setSelected(null);
          }}
        >
          ›
        </button>

      </div>

      <div className="fp-days">

        {["M", "T", "W", "T", "F", "S", "S"]
          .map((day, index) => (
            <small key={index}>
              {day}
            </small>
          ))}

        {Array.from(
          { length: start },
          (_, index) => (
            <span key={"blank-" + index} />
          )
        )}

        {Array.from(
          { length: count },
          (_, index) => {
            const day = index + 1;

            return (
              <button
                key={day}
                className={
                  "fp-day " +
                  (selected === day
                    ? "chosen"
                    : "")
                }
                onClick={() =>
                  setSelected(day)
                }
              >

                <span>{day}</span>

                <span className="fp-dots">

                  {events
                    .filter(event =>
                      Number(event.day) === day
                    )
                    .slice(0, 4)
                    .map(event => (
                      <i
                        key={event.id}
                        className={event.type}
                      />
                    ))}

                </span>

              </button>
            );
          }
        )}

      </div>

      <div className="fp-agenda">

        <div className="fp-agenda-head">

          <strong>
            {selected === null
              ? "This month"
              : new Date(
                  y,
                  m,
                  selected
                ).toLocaleDateString("en", {
                  weekday: "long",
                  month: "short",
                  day: "numeric"
                })}
          </strong>

          {selected !== null && (
            <button
              onClick={() =>
                setSelected(null)
              }
            >
              All
            </button>
          )}

        </div>

        {visible.length === 0 && (
          <p>No events recorded.</p>
        )}

        {visible.map(event => (
          <button
            key={event.id}
            className="fp-agenda-event"
            onClick={() =>
              onOpen(event, "calendar")
            }
          >

            <small>
              {event.day} {event.month}
              {" · "}
              {event.time}
            </small>

            <strong>{event.title}</strong>

          </button>
        ))}

      </div>

    </div>
  );
}

/* =========================================
   PHONE BODY
========================================= */

function PhoneBody({
  archive,
  scenario,
  activeTab,
  setActiveTab,
  children
}) {
  const [detail, setDetail] =
    useState(null);

  const [receiptId, setReceiptId] =
    useState(null);

  const [badImages, setBadImages] =
    useState([]);

  const gallery = archive.gallery || [];
  const messages = archive.messages || [];
  const notes = archive.notes || [];
  const places = archive.places || [];

  /*
    Include the actual archive so demo
    fragments also retain their location
    and future date.
  */

  const fragmentScenario = {
    ...scenario,
    archive
  };

  const visiblePhoto = item =>
    hasPhoto(item) &&
    !badImages.includes(item.image);

  function failPhoto(item) {
    setBadImages(previous =>
      previous.includes(item.image)
        ? previous
        : [...previous, item.image]
    );
  }

  const photos =
    gallery.filter(visiblePhoto);

  const clock =
    archive.localTime ||
    archive.deviceTime ||
    archive.day?.at(-1)?.time ||
    "18:42";

  const all = scenario.generated
    ? apps
    : [...apps, ["continue", "Continue"]];

  const latest = messages[0];

  const packageData =
    archive.package ||
    archive.futurePackage ||
    scenario.package ||
    scenario.futurePackage;

  const themes = [
    "#67504e",
    "#46534e",
    "#56516a"
  ];

  const themeIndex =
    scenario.id === "B"
      ? 1
      : scenario.id === "C"
        ? 2
        : 0;

  const theme = themes[themeIndex];

  const wallpaper =
    photos[0]?.image || "";

  function go(id) {
    setDetail(null);
    setActiveTab(id);
  }

  /* =========================================
     SAVE FRAGMENT
  ========================================= */

  function renderSaveButton(type, item) {
    if (!item) return null;

    return (
      <SaveFragment
        scenario={fragmentScenario}
        type={type}
        item={item}
      />
    );
  }

  /* =========================================
     PACKAGE CONNECTIONS
  ========================================= */

  function navigateFromPackage(link) {
    if (!link) return;

    const tabAliases = {
      photo: "gallery",
      message: "messages",
      note: "notes",
      place: "places"
    };

    const tab =
      tabAliases[link.tab] || link.tab;

    if (!apps.some(app => app[0] === tab)) {
      return;
    }

    setDetail(null);
    setActiveTab(tab);

    const items = archive[tab];

    if (Array.isArray(items)) {
      const targetId =
        link.id ??
        link.itemId ??
        link.artifactId;

      const target = items.find(item =>
        String(item.id) === String(targetId)
      );

      if (
        target &&
        [
          "gallery",
          "messages",
          "notes",
          "places",
          "calendar"
        ].includes(tab)
      ) {
        setDetail(target);
      }
    }

    requestAnimationFrame(() => {
      document
        .getElementById(
          "future-phone-" + scenario.id
        )
        ?.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
    });
  }

  function openPackage() {
    document
      .getElementById(
        "future-package-" + scenario.id
      )
      ?.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
  }

  const appButton = ([id, label]) => (
    <button
      key={id}
      onClick={() => go(id)}
      aria-label={label}
    >

      <span className={"fp-icon fp-" + id}>
        <Icon id={id} />
      </span>

      {label}

    </button>
  );

  /* =========================================
     PHOTO CREDIT
  ========================================= */

  function photoCredit(item) {
    if (!visiblePhoto(item)) return null;

    return (
      <PhotoCredit
        item={item}
        compact
      />
    );
  }

  /* =========================================
     ARTIFACT DETAILS
  ========================================= */

  function renderDetail() {
    if (!detail) return null;

    /* PHOTOGRAPH */

    if (activeTab === "gallery") {
      return (
        <div className="fp-photo-detail">

          {visiblePhoto(detail) && (
            <img
              src={detail.image}
              alt={detail.title}
              onError={() =>
                failPhoto(detail)
              }
            />
          )}

          <small>{detail.date}</small>

          <h3>{detail.title}</h3>

          <p>{detail.description}</p>

          {photoCredit(detail)}

          {renderSaveButton(
            "gallery",
            detail
          )}

        </div>
      );
    }

    /* CONVERSATION */

    if (activeTab === "messages") {
      return (
        <div className="fp-chat">

          <div className="fp-chat-person">

            <span className="fp-avatar">
              {detail.initials ||
               detail.person?.charAt(0)}
            </span>

            <strong>{detail.person}</strong>

            <small>{detail.time}</small>

          </div>

          {(detail.messages || [])
            .map((message, index) => (
              <div
                key={index}
                className={
                  "fp-bubble " +
                  (message.from === "me"
                    ? "mine"
                    : "theirs")
                }
              >
                {message.text}
              </div>
            ))}

          <small className="fp-muted">
            Fictional conversation · Read only
          </small>

          {renderSaveButton(
            "messages",
            detail
          )}

        </div>
      );
    }

    /* PERSONAL NOTE */

    if (activeTab === "notes") {
      return (
        <article className="fp-note-detail">

          <small>{detail.date}</small>

          <h2>{detail.title}</h2>

          <p>{detail.content}</p>

          <small>
            PERSONAL NOTE / UNLIVED
          </small>

          {renderSaveButton(
            "notes",
            detail
          )}

        </article>
      );
    }

    /* CALENDAR EVENT */

    if (activeTab === "calendar") {
      return (
        <article className="fp-event-detail">

          <small>CALENDAR EVENT</small>

          <div className="fp-event-number">

            <strong>{detail.day}</strong>

            <span>{detail.month}</span>

          </div>

          <h2>{detail.title}</h2>

          <p>{detail.time}</p>

          <small>{detail.type}</small>

          {renderSaveButton(
            "calendar",
            detail
          )}

        </article>
      );
    }

    /* SAVED PLACE */

    if (activeTab === "places") {
      return (
        <div className="fp-photo-detail">

          {visiblePhoto(detail) && (
            <img
              src={detail.image}
              alt={detail.name}
              onError={() =>
                failPhoto(detail)
              }
            />
          )}

          <small>SAVED PLACE</small>

          <h3>{detail.name}</h3>

          <p>{detail.detail}</p>

          {photoCredit(detail)}

          {renderSaveButton(
            "places",
            detail
          )}

        </div>
      );
    }

    return null;
  }

  /* =========================================
     APPLICATIONS
  ========================================= */

  function renderApp() {
    if (activeTab === "wallet") {
      return (
        <WalletApp
          archive={archive}
          onReceipt={id =>
            setReceiptId(id)
          }
        />
      );
    }

    if (activeTab === "weather") {
      return (
        <WeatherApp archive={archive} />
      );
    }

    if (activeTab === "day") {
      return (
        <DayApp archive={archive} />
      );
    }

    if (detail) {
      return renderDetail();
    }

    /* =====================================
       PHOTOS
    ===================================== */


    /* =====================================
       PHOTOS — UNLIVED 5.2
    ===================================== */

    if (activeTab === "gallery") {
      return (
        <PhoneGallery
          photos={photos}
          date={archive.date}
          onOpen={photo => setDetail(photo)}
          onError={photo => failPhoto(photo)}
        />
      );
    }


    /* =====================================
       MESSAGES
    ===================================== */

    if (activeTab === "messages") {
      return (
        <>

          <h2 className="fp-section-title">
            Messages
          </h2>

          <p className="fp-muted">
            {messages.length} conversations
          </p>

          {messages.map(person => (
            <button
              className="fp-thread"
              key={person.id}
              onClick={() =>
                setDetail(person)
              }
            >

              <span className="fp-avatar">
                {person.initials ||
                 person.person?.charAt(0)}
              </span>

              <span>

                <strong>
                  {person.person}
                </strong>

                <small>
                  {person.messages?.at(-1)?.text}
                </small>

              </span>

              <span>›</span>

            </button>
          ))}

        </>
      );
    }

    /* =====================================
       NOTES
    ===================================== */

    if (activeTab === "notes") {
      return (
        <>

          <h2 className="fp-section-title">
            Notes
          </h2>

          <p className="fp-muted">
            {notes.length} personal notes
          </p>

          <div className="fp-notes-list">

            {notes.map(note => (
              <button
                key={note.id}
                className="fp-note-preview"
                onClick={() =>
                  setDetail(note)
                }
              >

                <strong>{note.title}</strong>

                <small>{note.date}</small>

              </button>
            ))}

          </div>

        </>
      );
    }

    /* =====================================
       CALENDAR
    ===================================== */

    if (activeTab === "calendar") {
      return (
        <PhoneCalendar
          archive={archive}
          onOpen={item =>
            setDetail(item)
          }
        />
      );
    }

    /* =====================================
       PLACES
    ===================================== */

    if (activeTab === "places") {
      return (
        <>

          <h2 className="fp-section-title">
            My neighbourhood
          </h2>

          <p className="fp-muted">
            Places that became part of your life.
          </p>

          <FictionalMap
            places={places}
            location={archive.location}
            onOpen={setDetail}
          />

          <div className="fp-places-list">

            {places.map(place => (
              <div
                className="fp-place-wrapper"
                key={place.id}
              >
                <button
                  className="fp-place-card"
                  onClick={() => setDetail(place)}
                >
                  {visiblePhoto(place) && (
                    <img
                      src={place.image}
                      alt={place.name}
                      loading="lazy"
                      decoding="async"
                      onError={() => failPhoto(place)}
                    />
                  )}

                  <strong>{place.name}</strong>

                  <small>View memory ›</small>
                </button>

                {visiblePhoto(place) && (
                  <PhotoCredit
                    item={place}
                    compact
                  />
                )}
              </div>
            ))}

          </div>

        </>
      );
    }

    return children;
  }

  /* =========================================
     PHONE INTERFACE
  ========================================= */

  return (
    <div
      className="fp-layout"
      style={{
        "--life-accent": theme
      }}
    >

      <div
        className="fp-device"
        id={"future-phone-" + scenario.id}
      >

        <div
          className={
            "fp-screen " +
            (activeTab === "home"
              ? "fp-home"
              : "fp-app")
          }
          style={
            activeTab === "home"
              ? {
                  backgroundImage: wallpaper
                    ? `linear-gradient(180deg, #17161580, #171615e8), url("${wallpaper}")`
                    : `linear-gradient(145deg, ${theme}, #171615)`
                }
              : undefined
          }
        >

          {/* STATUS BAR */}

          <div className="fp-status">

            <span>{clock}</span>

            <svg
              width="48"
              height="14"
              viewBox="0 0 48 14"
              fill="none"
              stroke="currentColor"
              aria-hidden="true"
            >

              <path
                d="M1 11V9M4 11V6M7 11V3M12 5q7-6 14 0M15 8q4-4 8 0M18 11h2"
                strokeWidth="2"
              />

              <rect
                x="30"
                y="3"
                width="15"
                height="9"
                rx="2"
              />

              <rect
                x="32"
                y="5"
                width="11"
                height="5"
                fill="currentColor"
              />

              <path d="M47 6v3" />

            </svg>

          </div>

          <div className="fp-island" />

          {activeTab === "home" ? (
            <>

              {/* HOME CLOCK */}

              <div className="fp-clock">

                <small>
                  {archive.dayDate ||
                   archive.date}
                </small>

                <strong>{clock}</strong>

                <span>
                  {archive.location}
                </span>

              </div>

              {/* APPLICATION GRID */}

              <div className="fp-apps">

                {all
                  .filter(app =>
                    ![
                      "gallery",
                      "messages",
                      "notes"
                    ].includes(app[0])
                  )
                  .map(appButton)}

              </div>

              {/* MESSAGE NOTIFICATION */}

              {latest && (
                <button
                  className="fp-notification"
                  onClick={() => {
                    setActiveTab("messages");
                    setDetail(latest);
                  }}
                >

                  <small>MESSAGES</small>

                  <strong>
                    {latest.person}
                  </strong>

                  <span>
                    {latest.messages?.at(-1)?.text}
                  </span>

                </button>
              )}

              {/* PACKAGE NOTIFICATION */}

              {packageData && (
                <button
                  className="fp-package-notification"
                  onClick={openPackage}
                >

                  <span>✉</span>

                  <div>

                    <small>
                      UNLIVED CORRESPONDENCE
                    </small>

                    <strong>
                      A package has arrived
                    </strong>

                    <span>
                      From your possible future
                    </span>

                  </div>

                </button>
              )}

              {/* DOCK */}

              <div className="fp-dock">

                {all
                  .filter(app =>
                    [
                      "gallery",
                      "messages",
                      "notes"
                    ].includes(app[0])
                  )
                  .map(appButton)}

              </div>

            
              {wallpaper && photos[0] && (
                <div className="fp-wallpaper-credit">
                  <PhotoCredit
                    item={photos[0]}
                    compact
                  />
                </div>
              )}

            </>
          ) : (
            <>

              {/* APPLICATION HEADER */}

              <div className="fp-appbar">

                <button
                  onClick={() =>
                    detail
                      ? setDetail(null)
                      : go("home")
                  }
                >
                  ‹ {detail ? "Back" : "Home"}
                </button>

                <strong>
                  {detail
                    ? detail.person ||
                      detail.title ||
                      detail.name ||
                      "Memory"
                    : all.find(app =>
                        app[0] === activeTab
                      )?.[1]}
                </strong>

              </div>

              {/* APPLICATION CONTENT */}

              <div
                className="fp-content"
                key={
                  activeTab +
                  String(detail?.id || "")
                }
              >
                {renderApp()}
              </div>

            </>
          )}

          <button
            className="fp-homebar"
            aria-label="Return to home screen"
            onClick={() => go("home")}
          />

        </div>

      </div>

      {/* =====================================
          FUTURE CORRESPONDENCE
      ===================================== */}

      <div className="fp-story">

        <small>
          PERSONAL CORRESPONDENCE / {scenario.id}
        </small>

        <h3>
          Somewhere,
          <br />
          <em>another you.</em>
        </h3>

        <p>
          A collection of ordinary moments
          from a life you have not lived.
        </p>

        <div
          id={"future-package-" + scenario.id}
        >

          <FuturePackage
            data={packageData}
            location={archive.location}
            archive={archive}
            scenario={fragmentScenario}
            onNavigate={navigateFromPackage}
          />

        </div>

        <small>
          ONE POSSIBLE LIFE · NOT A PREDICTION
        </small>

      </div>

      {/* =====================================
          RECEIPT VIEWER
      ===================================== */}

      {receiptId !== null && (() => {
        const receipt =
          packageData?.objects?.find(item =>
            String(item.id) ===
              String(receiptId) &&
            item.kind === "receipt"
          );

        return (
          <div
            className="fp-receipt-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Saved receipt"
            onClick={() =>
              setReceiptId(null)
            }
          >

            <div
              className="fp-receipt-paper"
              onClick={event =>
                event.stopPropagation()
              }
            >

              <button
                onClick={() =>
                  setReceiptId(null)
                }
                aria-label="Close receipt"
              >
                ×
              </button>

              <h4>
                {receipt?.title ||
                 "Receipt unavailable"}
              </h4>

              {receipt && (
                <>

                  <small>
                    {receipt.date}
                  </small>

                  <pre>
                    {receipt.content}
                  </pre>

                  <div
                    className="fp-receipt-bars"
                    aria-hidden="true"
                  />

                  <SaveFragment
                    scenario={fragmentScenario}
                    type="package"
                    item={receipt}
                  />

                </>
              )}

            </div>

          </div>
        );
      })()}

    </div>
  );
}

/* =========================================
   EXPORT
========================================= */

export default function FuturePhone(props) {
  return (
    <PhoneBody
      key={props.scenario.id}
      {...props}
    />
  );
}