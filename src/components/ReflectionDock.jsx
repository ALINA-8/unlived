
import "./ReflectionDock.css";

export default function ReflectionDock({
  lives = [],
  selectedId,
  reflecting = false,
  running = false,
  onSelect,
  onReflect,
  onBack
}) {
  if (!lives.length) return null;

  return (
    <nav
      className="rd53"
      aria-label="Archive navigation"
    >

      <div className="rd53-inner">

        <div className="rd53-label">

          <small>YOUR POSSIBILITIES</small>

          <strong>
            {reflecting
              ? "Reflection"
              : "Explore your lives"}
          </strong>

        </div>

        <div className="rd53-lives">

          {lives.map(item => item.id).map((id, index) => {
            const life = lives.find(
              item => item.id === id
            );

            return (
              <button
                key={id}
                type="button"
                disabled={!life}
                className={
                  "rd53-life " +
                  (
                    selectedId === id &&
                    !reflecting
                      ? "active"
                      : ""
                  )
                }
                onClick={() => onSelect?.(life)}
                title={
                  life?.title ||
                  "Archive not available yet"
                }
              >

                <span>0{index + 1}</span>

                <strong>
                  {life?.title ||
                    (running
                      ? "Preparing"
                      : "Unavailable")}
                </strong>

              </button>
            );
          })}

        </div>

        {reflecting ? (
          <button
            type="button"
            className="rd53-reflect"
            onClick={onBack}
          >
            <span>←</span>
            Back to lives
          </button>
        ) : (
          <button
            type="button"
            className="rd53-reflect"
            onClick={onReflect}
          >
            {lives.length === 1 ? "Reflect on this life" : "Reflect on your lives"}
            <span>→</span>
          </button>
        )}

      </div>

    </nav>
  );
}
