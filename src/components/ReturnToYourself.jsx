import { useState, useEffect } from "react";
import "./ReturnToYourself.css";

const STORAGE_KEY = "unlived-return-v78";

const EMPTY_RECORD = {
  letter: "",
  experiment: "",
  duration: 7,
  startedAt: null,
  closed: false,
  observation: ""
};

function readStorage() {
  try {
    return JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "{}"
    ) || {};
  } catch {
    return {};
  }
}

function getLifeKey(lives) {
  return JSON.stringify(
    lives.map(life => [
      life.id,
      life.title,
      life.archive?.location,
      life.archive?.date,
      life.description
    ])
  );
}

export default function ReturnToYourself({
  lives = []
}) {
  const lifeKey = getLifeKey(lives);

  const [storage, setStorage] = useState(readStorage);
  const [storageError, setStorageError] = useState(false);

  const record = {
    ...EMPTY_RECORD,
    ...storage[lifeKey]
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(storage)
      );

      setStorageError(false);

    } catch {
      setStorageError(true);
    }
  }, [storage]);

  function update(changes) {
    setStorage(previous => ({
      ...previous,
      [lifeKey]: {
        ...EMPTY_RECORD,
        ...previous[lifeKey],
        ...changes,
        updatedAt: new Date().toISOString()
      }
    }));
  }

  function closeChapter() {
    update({ closed: true });
  }

  function startExperiment() {
    if (!record.experiment.trim()) return;

    update({
      startedAt: new Date().toISOString(),
      completedAt: null
    });
  }

  function resetChapter() {
    if (!window.confirm(
      "Delete your letter and personal experiment?"
    )) return;

    setStorage(previous => {
      const next = { ...previous };
      delete next[lifeKey];
      return next;
    });
  }

  const started = record.startedAt
    ? new Date(record.startedAt)
    : null;

  const validStart =
    started && Number.isFinite(started.getTime());

  const endDate = validStart
    ? new Date(started)
    : null;

  if (endDate) {
    endDate.setDate(
      endDate.getDate() + Number(record.duration)
    );
  }

  const daysLeft = record.completedAt
    ? 0
    : endDate
    ? Math.max(
        0,
        Math.ceil(
          (endDate.getTime() - Date.now())
          / 86400000
        )
      )
    : null;

  if (!lives.length) return null;

  return (
    <section className="rty78">

      <header className="rty78-header">
        <small>UNLIVED / THE RETURN</small>

        <span className="rty78-line" />

        <h2>
          {record.closed
            ? "Your life is still unwritten."
            : "Back to your own life."}
        </h2>

        <p>
          {record.closed
            ? "These were possibilities, not promises."
            : "What would you like to bring into the life you actually live?"}
        </p>
      </header>

      {!record.closed ? (
        <>

          <article className="rty78-letter">

            <small>01 / A LETTER TO YOURSELF</small>

            <h3>Dear me,</h3>

            <p>
              You don't need to choose a life.
              Just write down what you noticed.
            </p>

            <textarea
              aria-label="Letter to yourself"
              value={record.letter}
              maxLength={10000}
              placeholder={
                "Something surprised me...\n\n" +
                "Something I would miss...\n\n" +
                "Something I want to understand better..."
              }
              onChange={event =>
                update({
                  letter: event.target.value
                })
              }
            />

            <span className="rty78-signature">
              With curiosity, your present self.
            </span>

          </article>

          <article className="rty78-experiment">

            <small>02 / A SMALL EXPERIMENT</small>

            <h3>Something to try.</h3>

            <p>
              Choose one small, reversible action
              inspired by what you discovered.
              You do not need to make a major decision.
            </p>

            <textarea
              aria-label="Your personal experiment"
              value={record.experiment}
              maxLength={2000}
              disabled={Boolean(validStart)}
              placeholder="I would like to try..."
              onChange={event =>
                update({
                  experiment: event.target.value
                })
              }
            />

            {!validStart && (
              <>
                <p className="rty78-label">
                  How long would you like to try it?
                </p>

                <div className="rty78-durations">

                  {[1, 3, 7, 14].map(days => (
                    <button
                      type="button"
                      key={days}
                      aria-pressed={
                        record.duration === days
                      }
                      className={
                        record.duration === days
                          ? "selected"
                          : ""
                      }
                      onClick={() =>
                        update({ duration: days })
                      }
                    >
                      {days} {days === 1 ? "day" : "days"}
                    </button>
                  ))}

                </div>

                <button
                  type="button"
                  className="rty78-secondary"
                  disabled={!record.experiment.trim()}
                  onClick={startExperiment}
                >
                  Begin experiment
                </button>
              </>
            )}

          </article>

          <button
            type="button"
            className="rty78-close"
            onClick={closeChapter}
          >
            Close this chapter
          </button>

          <p className="rty78-optional">
            You can leave without writing anything.
          </p>

        </>
      ) : (
        <div className="rty78-ending">

          <div
            className="rty78-envelope"
            aria-hidden="true"
          >
            <div className="rty78-envelope-flap" />
            <div className="rty78-envelope-seal">
              U
            </div>
          </div>

          <p>
            Somewhere between these imagined lives,
            you may have noticed something about
            the one you already have.
          </p>

          <h3>
            The next moment belongs to you.
          </h3>

          {record.letter.trim() && (
            <details className="rty78-saved-letter">
              <summary>Open your letter</summary>

              <p>{record.letter}</p>
            </details>
          )}

          {record.experiment.trim() && !validStart && (
            <article className="rty78-followup">
              <small>YOUR PLANNED EXPERIMENT</small>

              <p>{record.experiment}</p>

              <button
                type="button"
                className="rty78-secondary"
                onClick={startExperiment}
              >
                Begin experiment
              </button>
            </article>
          )}

          <button
            type="button"
            className="rty78-secondary"
            onClick={() => update({ closed: false })}
          >
            Reopen chapter
          </button>

        </div>
      )}

      {validStart && (
        <article className="rty78-followup">

          <small>YOUR REAL-LIFE EXPERIMENT</small>

          <h3>{record.experiment}</h3>

          <div className="rty78-date">
            {daysLeft > 0
              ? `${daysLeft} days remaining`
              : "Time to look back"}
          </div>

          <p>
            Started on{" "}
            {started.toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric"
            })}
          </p>

          <div
            className="rty78-progress"
            role="progressbar"
            aria-label="Elapsed experiment time"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(
              Math.max(
                0,
                Math.min(
                  100,
                  (1 - daysLeft / record.duration) * 100
                )
              )
            )}
          >
            <span
              style={{
                width: `${
                  Math.max(
                    0,
                    Math.min(
                      100,
                      (1 - daysLeft / record.duration) * 100
                    )
                  )
                }%`
              }}
            />
          </div>

          <label>
            What have you noticed?

            <textarea
              value={record.observation}
              maxLength={5000}
              placeholder={
                "Did it feel the way you imagined?"
              }
              onChange={event =>
                update({
                  observation: event.target.value
                })
              }
            />
          </label>

          <p className="rty78-optional">
            You can stop, change or abandon
            this experiment at any time.
          </p>

          <button
            type="button"
            className="rty78-secondary"
            onClick={() =>
              update({
                startedAt: null,
                closed: false
              })
            }
          >
            Stop or edit experiment
          </button>

        </article>
      )}

      <footer className="rty78-footer">

        <span>
          {storageError
            ? "Unable to save on this device."
            : "Saved privately on this device."}
        </span>

        <button
          type="button"
          onClick={resetChapter}
        >
          Delete this chapter
        </button>

      </footer>

    </section>
  );
}
