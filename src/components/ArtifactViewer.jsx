
function ArtifactViewer({ artifact, onClose }) {
  if (!artifact) return null;

  return (
    <div className="viewer-backdrop" onClick={onClose}>
      <div
        className="viewer-window"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="viewer-header">
          <span>UNLIVED / PERSONAL ARCHIVE</span>

          <button onClick={onClose}>
            CLOSE ×
          </button>
        </div>

        <div className="viewer-content">

          {artifact.type === "gallery" && (
            <>
              <img
                className="viewer-image"
                src={artifact.image}
                alt={artifact.title}
              />

              <p className="viewer-date">{artifact.date}</p>
              <h2>{artifact.title}</h2>
              <p>{artifact.description}</p>
            </>
          )}

          {artifact.type === "message" && (
            <>
              <div className="conversation-heading">
                <div className="conversation-avatar">
                  {artifact.initials}
                </div>

                <div>
                  <h2>{artifact.person}</h2>
                  <p>{artifact.time}</p>
                </div>
              </div>

              <div className="conversation">
                {artifact.messages.map((message, index) => (
                  <div
                    key={index}
                    className={`chat-message ${message.from === "me" ? "my-message" : "their-message"}`}
                  >
                    {message.text}
                  </div>
                ))}
              </div>

              <p className="conversation-note">
                A fragment of a possible future conversation.
              </p>
            </>
          )}

          {artifact.type === "note" && (
            <>
              <p className="viewer-date">{artifact.date}</p>

              <h2>{artifact.title}</h2>

              <div className="note-full-text">
                {artifact.content}
              </div>

              <p className="viewer-signature">
                PERSONAL NOTE / UNLIVED
              </p>
            </>
          )}

          {artifact.type === "calendar" && (
            <>
              <p className="viewer-date">CALENDAR EVENT</p>

              <div className="event-date">
                <span>{artifact.month}</span>
                <strong>{artifact.day}</strong>
              </div>

              <h2>{artifact.title}</h2>

              <p>Scheduled at {artifact.time}</p>

              <p className="viewer-date">
                {artifact.typeLabel}
              </p>
            </>
          )}

          {artifact.type === "place" && (
            <>
              <img
                className="viewer-image"
                src={artifact.image}
                alt={artifact.name}
              />

              <p className="viewer-date">SAVED PLACE</p>

              <h2>{artifact.name}</h2>

              <p>{artifact.detail}</p>
            </>
          )}

        </div>

        <div className="viewer-footer">
          <span>AN UNLIVED POSSIBILITY</span>
          <span>ARCHIVE ITEM</span>
        </div>

      </div>
    </div>
  );
}

export default ArtifactViewer;
