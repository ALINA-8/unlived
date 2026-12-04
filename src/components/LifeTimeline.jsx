
import "./LifeTimeline.css";

function LifeTimeline({ archive, onOpen }) {
  if (!archive) return null;

  const yearMatch = archive.date?.match(/\d{4}/);
  const year = yearMatch ? yearMatch[0] : "2027";

  const events = [
    ...(archive.gallery || []).map((item) => ({
      ...item,
      type: "gallery",
      typeLabel: "PHOTOGRAPH",
      timelineDate: new Date(item.date),
      timelineTitle: item.title,
      timelineDescription: item.description,
    })),

    ...(archive.notes || []).map((item) => ({
      ...item,
      type: "notes",
      typeLabel: "PERSONAL NOTE",
      timelineDate: new Date(item.date),
      timelineTitle: item.title,
      timelineDescription: item.content,
    })),

    ...(archive.calendar || []).map((item) => ({
      ...item,
      type: "calendar",
      typeLabel: "CALENDAR EVENT",
      timelineDate: new Date(
        `${item.month} ${item.day}, ${year}`
      ),
      timelineTitle: item.title,
      timelineDescription: item.time,
    })),
  ]
    .filter((item) => !Number.isNaN(item.timelineDate.getTime()))
    .sort((a, b) => a.timelineDate - b.timelineDate);

  const formatDate = (date) => {
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }).toUpperCase();
  };

  return (
    <section className="timeline-section">
      <div className="timeline-intro">
        <span>THE STORY SO FAR</span>
        <h2>Life, in moments.</h2>
        <p>
          A collection of moments, encounters and small
          decisions that shaped this possible life.
        </p>
      </div>

      <div className="timeline-summary">
        <div>
          <strong>{events.length}</strong>
          <span>ARCHIVED MOMENTS</span>
        </div>

        <div>
          <strong>{archive.location}</strong>
          <span>YOUR LOCATION</span>
        </div>

        <div>
          <strong>{year}</strong>
          <span>THE YEAR</span>
        </div>
      </div>

      <div className="timeline-list">
        {events.length === 0 ? (
          <div className="timeline-empty">
            No moments have been archived yet.
          </div>
        ) : (
          events.map((event, index) => (
            <button
              className="timeline-event"
              key={`${event.type}-${event.id}`}
              onClick={() =>
                onOpen({
                  ...event,
                  typeLabel: event.typeLabel,
                })
              }
            >
              <div className="timeline-date">
                {formatDate(event.timelineDate)}
              </div>

              <div className="timeline-marker">
                <span />
              </div>

              <div className="timeline-card">
                <div className="timeline-card-top">
                  <span>{event.typeLabel}</span>
                  <span>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                {event.type === "gallery" && (
                  <img
                    src={event.image}
                    alt={event.title}
                    className="timeline-image"
                  />
                )}

                <h3>{event.timelineTitle}</h3>

                <p>
                  {event.timelineDescription}
                </p>

                <span className="timeline-open">
                  EXPLORE MOMENT ↗
                </span>
              </div>
            </button>
          ))
        )}
      </div>

      <div className="timeline-ending">
        <span>END OF CURRENT RECORD</span>
        <p>
          Every life is made of moments that once seemed ordinary.
        </p>
      </div>
    </section>
  );
}

export default LifeTimeline;
