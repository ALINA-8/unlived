import { useState } from "react";
import FuturePhone, { PhoneCalendar } from "./FuturePhone";

import { archives } from "../data/artifacts";
import ArtifactViewer from "./ArtifactViewer";
import LifeTimeline from "./LifeTimeline";
import LifeContinuation from "./LifeContinuation";

function LifeArchive({ scenario, onClose }) {
  const [activeTab, setActiveTab] = useState("home");
  const [selectedArtifact, setSelectedArtifact] = useState(null);

  // New materials added to the alternative life
  const [newItems, setNewItems] = useState({
    gallery: [],
    messages: [],
    notes: [],
    calendar: [],
  });

  if (!scenario) return null;

  const baseArchive = scenario.archive || archives[scenario.id];

  if (!baseArchive) return null;

  // Combine original archive with new materials
  const archive = {
    ...baseArchive,
    gallery: [...baseArchive.gallery, ...newItems.gallery],
    messages: [...baseArchive.messages, ...newItems.messages],
    notes: [...baseArchive.notes, ...newItems.notes],
    calendar: [...baseArchive.calendar, ...newItems.calendar],
  };

  const tabs = [
    { id: "gallery", label: "GALLERY", number: "01" },
    { id: "messages", label: "MESSAGES", number: "02" },
    { id: "notes", label: "NOTES", number: "03" },
    { id: "calendar", label: "CALENDAR", number: "04" },
    { id: "places", label: "PLACES", number: "05" },
    { id: "timeline", label: "TIMELINE", number: "06" },
    ...(!scenario.generated ? [{ id: "continue", label: "CONTINUE", number: "07" }] : []),
  ];

  // Open individual archive artifacts
  function openArtifact(artifact, type) {
    setSelectedArtifact({
      ...artifact,
      type,
      typeLabel: type.toUpperCase(),
    });
  }

  // Generate the next chapter
  function handleGenerateChapter(reflection) {
    const galleryId =
      Math.max(0, ...archive.gallery.map((item) => item.id)) + 1;

    const messageId =
      Math.max(0, ...archive.messages.map((item) => item.id)) + 1;

    const noteId =
      Math.max(0, ...archive.notes.map((item) => item.id)) + 1;

    const calendarId =
      Math.max(0, ...archive.calendar.map((item) => item.id)) + 1;

    const additions = {
      gallery: [
        {
          id: galleryId,
          title: "An October afternoon",
          date: "October 07, 2027",
          image:
            "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1000&q=85",
          description: "A new moment in this possible life.",
        },
      ],

      messages: [
        {
          id: messageId,
          person: "Marta",
          initials: "M",
          time: "October 07, 20:14",
          messages: [
            {
              from: "them",
              text: "Hey! How was your day?",
            },
            {
              from: "me",
              text: reflection.trim()
                ? `I've been thinking about something today. ${reflection.trim()}`
                : "It was a quiet day, but a good one.",
            },
            {
              from: "them",
              text: "We should do something together this weekend!",
            },
          ],
        },
      ],

      notes: [
        {
          id: noteId,
          title: "A new chapter",
          date: "October 07, 2027",
          content: reflection.trim()
            ? `Today I found myself thinking about this life. ${reflection.trim()} Maybe I am slowly discovering what matters to me here.`
            : "Another month has started. I am beginning to notice how much can change through small everyday moments.",
        },
      ],

      calendar: [
        {
          id: calendarId,
          day: "11",
          month: "OCT",
          title: "Weekend plans with Marta",
          time: "16:00",
          type: "social",
        },
      ],
    };

    setNewItems((previous) => ({
      gallery: [...previous.gallery, ...additions.gallery],
      messages: [...previous.messages, ...additions.messages],
      notes: [...previous.notes, ...additions.notes],
      calendar: [...previous.calendar, ...additions.calendar],
    }));
  }

  return (
    <section className="archive-section" id="life-archive">

      {/* TOPBAR */}

      <div className="archive-topbar">
        <span>UNLIVED / PERSONAL ARCHIVE</span>

        <button onClick={onClose}>
          CLOSE ARCHIVE ×
        </button>
      </div>

      {/* ARCHIVE HEADING */}

      <div className="archive-heading">

        <p className="archive-eyebrow">
          ALTERNATIVE LIFE / POSSIBILITY {scenario.id}
        </p>

        <h2>{scenario.title}</h2>

        <div className="archive-meta">
          <span>⌖ {archive.location}</span>
          <span>{archive.date}</span>
        </div>

        <p className="archive-description">
          {archive.description}
          {scenario.generated && <span> — Fictional archive. Images are illustrative stock photographs.</span>}
        </p>

      </div>

      <div className="archive-divider">
        <span>THE DIGITAL FOOTPRINT</span>
        <span>ARCHIVE / 001</span>
      </div>

      <FuturePhone archive={archive} scenario={scenario} activeTab={activeTab} setActiveTab={(tab) => { setActiveTab(tab); setSelectedArtifact(null); }}>
          {/* GALLERY */}

          {activeTab === "gallery" && (
            <div className="archive-gallery">

              {archive.gallery.map((item) => (
                <button
                  key={item.id}
                  className="gallery-item"
                  onClick={() => openArtifact(item, "gallery")}
                >
                  <img src={item.image} alt={item.title} />

                  <div className="gallery-caption">
                    <span>{item.title}</span>
                    <span>↗</span>
                  </div>

                  <p>{item.date}</p>
                </button>
              ))}

            </div>
          )}

          {/* MESSAGES */}

          {activeTab === "messages" && (
            <div className="archive-messages">

              {archive.messages.length > 0 ? (
                archive.messages.map((item) => (
                  <button
                    key={item.id}
                    className="message-item"
                    onClick={() => openArtifact(item, "message")}
                  >
                    <div className="message-avatar">
                      {item.initials}
                    </div>

                    <div className="message-info">
                      <strong>{item.person}</strong>
                      <p>
                        {item.messages[item.messages.length - 1].text}
                      </p>
                    </div>

                    <span>{item.time}</span>
                    <span className="message-arrow">↗</span>
                  </button>
                ))
              ) : (
                <div className="archive-empty">
                  <span>NO CONVERSATIONS YET</span>
                  <p>
                    This possible life has more stories to unfold.
                  </p>
                </div>
              )}

            </div>
          )}

          {/* NOTES */}

          {activeTab === "notes" && (
            <div className="archive-notes">

              {archive.notes.map((item) => (
                <button
                  key={item.id}
                  className="note-item"
                  onClick={() => openArtifact(item, "note")}
                >
                  <span>{item.date}</span>
                  <h4>{item.title}</h4>
                  <p>{item.content}</p>
                  <span className="note-open">OPEN NOTE ↗</span>
                </button>
              ))}

            </div>
          )}

          {activeTab === "calendar" && <PhoneCalendar archive={archive} onOpen={openArtifact} />}

          {/* PLACES */}

          {activeTab === "places" && (
            <div className="archive-places">

              {archive.places.length > 0 ? (
                archive.places.map((item) => (
                  <button
                    key={item.id}
                    className="place-item"
                    onClick={() => openArtifact(item, "place")}
                  >
                    <img src={item.image} alt={item.name} />

                    <div>
                      <h4>{item.name}</h4>
                      <p>{item.detail}</p>
                      <span>VIEW PLACE ↗</span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="archive-empty">
                  <span>NO SAVED PLACES YET</span>
                  <p>
                    More places will appear as this life unfolds.
                  </p>
                </div>
              )}

            </div>
          )}

          {/* TIMELINE */}

          {activeTab === "timeline" && (
            <LifeTimeline
              archive={archive}
              onOpen={(event) =>
                openArtifact(
                  event,
                  event.type === "notes" ? "note" : event.type
                )
              }
            />
          )}

          {/* CONTINUE THIS LIFE */}

          {activeTab === "continue" && (
            <LifeContinuation
              archive={archive}
              onGenerate={handleGenerateChapter}
            />
          )}

      </FuturePhone>

      {/* BOTTOM */}

      <div className="archive-bottom">
        <span>UNLIVED / A DIFFERENT VERSION OF YOU</span>
        <span>END OF ARCHIVE VIEW</span>
      </div>

      {/* ARTIFACT VIEWER */}

      <ArtifactViewer
        artifact={selectedArtifact}
        onClose={() => setSelectedArtifact(null)}
      />

    </section>
  );
}

export default LifeArchive;