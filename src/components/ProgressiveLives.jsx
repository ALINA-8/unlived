import ScenarioCard from "./ScenarioCard";

import "./ProgressiveLives.css";

const NUMBERS = {
  A: "01",
  B: "02",
  C: "03"
};

const STATUS = {
  waiting: "Waiting to begin",
  generating: "Creating your archive",
  photos: "Finding photographs",
  ready: "Ready to explore",
  error: "Generation unsuccessful",
  cancelled: "Generation cancelled"
};

function PendingCard({ slot }) {
  const failed =
    slot.status === "error" ||
    slot.status === "cancelled";

  return (
    <article
      className={`pl-pending ${
        failed ? "failed" : ""
      }`}
    >
      <div className="pl-pending-image">

        <span className="pl-pending-number">
          {NUMBERS[slot.id]}
        </span>

        <div className="pl-orbit orbit-one" />

        <div className="pl-orbit orbit-two" />

        <div className="pl-orbit orbit-three" />

        <span className="pl-symbol">
          U
        </span>

        <div className="pl-pending-caption">
          {failed
            ? "ARCHIVE UNAVAILABLE"
            : "A LIFE IN THE MAKING"}
        </div>

      </div>

      <div className="pl-pending-info">

        <span className="pl-small">
          POSSIBILITY {NUMBERS[slot.id]}
        </span>

        <h3>
          {failed
            ? "Not yet discovered"
            : "Taking shape"}
        </h3>

        <p>
          {STATUS[slot.status] ||
            "Preparing archive"}
        </p>

        {!failed && (
          <div className="pl-skeleton">
            <span />
            <span />
          </div>
        )}

      </div>
    </article>
  );
}

export default function ProgressiveLives({
  slots = [],
  running = false,
  selectedId,
  onSelect,
  onCancel,
  error,
  duration
}) {
  const readyCount = slots.filter(
      slot => slot.life && (
        !running ||
        slot.photosReady ||
        slot.status === "ready"
      )
    ).length;

  const photoCount =
    slots.filter(
      slot => slot.photosReady
    ).length;

  const percentage =
    slots.length
      ? (readyCount / slots.length) * 100
      : 0;

  return (
    <section
      className="pl-section"
      id="possibilities"
    >
      <header className="pl-header">

        <div>

          <span className="pl-small">
            THE POSSIBILITIES
          </span>

          <h2>{slots.length === 1 ? "One possible life." : `${slots.length} possible lives.`}</h2>

        </div>

        <div
          className="pl-progress-info"
          aria-live="polite"
        >
          <span>
            {readyCount} / {slots.length} archives ready
          </span>

          {running && (
            <small>
              {photoCount} / {slots.length} photo collections
            </small>
          )}

          {!running && duration != null && (
            <small>
              Generated in {
                Math.round(duration)
              }s
            </small>
          )}
        </div>

      </header>

      {running && (
        <div className="pl-progress-track">

          <div
            className="pl-progress-fill"
            style={{
              width: `${percentage}%`
            }}
          />

        </div>
      )}

      <div className="pl-grid">

        {slots.map(slot => (
          <div
            className="pl-slot"
            key={slot.id}
          >
            
{slot.life &&
 running &&
 !slot.photosReady &&
 slot.status !== "ready" ? (
  <article
    className="ar66-card"
    aria-busy="true"
  >
    <div className="ar66-cover">
      <div className="ar66-monogram">U.</div>

      <div className="ar66-loading">
        <span className="ar66-spinner" />
        Collecting photographs...
      </div>
    </div>

    <div className="ar66-content">
      <small>POSSIBILITY {slot.id}</small>

      <h3>{slot.life.title}</h3>

      <p>{slot.life.description}</p>

      <button disabled type="button">
        Preparing archive...
      </button>
    </div>
  </article>
) : slot.life ? (
              <>
                <ScenarioCard
                  scenario={slot.life}
                  isSelected={
                    selectedId === slot.id
                  }
                  onSelect={onSelect}
                />

                <div className="pl-card-status">

                  <span
                    className={`pl-status-dot ${
                      slot.photosReady
                        ? "complete"
                        : ""
                    }`}
                  />

                  {slot.status === "photos"
                    ? "Collecting photographs..."
                    : "Archive ready"}

                </div>
              </>
            ) : (
              <PendingCard slot={slot} />
            )}
          </div>
        ))}

      </div>

      {error && (
        <p
          className="pl-error"
          role="alert"
        >
          {error}
        </p>
      )}

      {running && (
        <footer className="pl-footer">

          <span>
            {readyCount > 0
              ? "Explore any available archive while the others are being created."
              : "Your archives are being created independently."}
          </span>

          <button
            type="button"
            onClick={onCancel}
          >
            Stop generation
          </button>

        </footer>
      )}

    </section>
  );
}