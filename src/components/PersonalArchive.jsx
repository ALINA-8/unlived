
import { useState, useEffect } from "react";
import SavedLives from "./SavedLives";
import "./PersonalArchive.css";

const STORAGE_KEY = "unlived-return-v78";

function readRecords() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "{}"
    );

    return data && typeof data === "object"
      ? data
      : {};
  } catch {
    return {};
  }
}

function getOrigins(key) {
  try {
    const lives = JSON.parse(key);

    if (!Array.isArray(lives)) return [];

    return lives.map(life => ({
      title: life[1] || "Possible life",
      location: life[2] || "",
      date: life[3] || ""
    }));
  } catch {
    return [];
  }
}

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (!Number.isFinite(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function getProgress(record, now) {
  const duration = Math.max(
    1,
    Number(record.duration) || 7
  );

  const start = record.startedAt
    ? new Date(record.startedAt)
    : null;

  if (!start || !Number.isFinite(start.getTime())) {
    return {
      status: "Planned",
      duration,
      percent: 0,
      day: 0,
      end: null
    };
  }

  const end = new Date(start);
  end.setDate(end.getDate() + duration);

  const elapsed = Math.max(
    0,
    now - start.getTime()
  );

  const total = end.getTime() - start.getTime();

  const percent = Math.min(
    100,
    Math.round(elapsed / total * 100)
  );

  const day = Math.min(
    duration,
    Math.floor(elapsed / 86400000) + 1
  );

  const finished =
    Boolean(record.completedAt) ||
    now >= end.getTime();

  return {
    status: finished
      ? "Completed"
      : "In progress",
    duration,
    percent: finished ? 100 : percent,
    day,
    end
  };
}

function Origins({ recordKey }) {
  const origins = getOrigins(recordKey);

  return (
    <div className="pa811-origins">
      {origins.map((life, index) => (
        <span key={index}>
          {life.title}
          {life.location && ` · ${life.location}`}
        </span>
      ))}
    </div>
  );
}

function LetterCard({ recordKey, record, onUpdate }) {
  const [editing, setEditing] = useState(false);

  return (
    <article className="pa811-letter">

      <div className="pa811-envelope">
        <div className="pa811-envelope-flap" />
        <span>U</span>
      </div>

      <div className="pa811-letter-main">

        <small>LETTER TO YOURSELF</small>

        <h3>Dear me,</h3>

        <Origins recordKey={recordKey} />

        {record.updatedAt && (
          <p className="pa811-date">
            Last edited {formatDate(record.updatedAt)}
          </p>
        )}

        <details className="pa811-letter-content">

          <summary>Open your letter</summary>

          {editing ? (
            <textarea
              aria-label="Edit your letter"
              value={record.letter || ""}
              maxLength={10000}
              onChange={event =>
                onUpdate(recordKey, {
                  letter: event.target.value
                })
              }
            />
          ) : (
            <div className="pa811-letter-text">
              {record.letter}
            </div>
          )}

          <button
            className="pa811-button"
            onClick={() => setEditing(!editing)}
          >
            {editing ? "Done" : "Edit letter"}
          </button>

        </details>

      </div>

    </article>
  );
}

function ExperimentCard({
  recordKey,
  record,
  now,
  onUpdate
}) {
  const progress = getProgress(record, now);

  const active =
    progress.status === "In progress";

  const planned =
    progress.status === "Planned";

  function start() {
    onUpdate(recordKey, {
      startedAt: new Date().toISOString(),
      completedAt: null
    });
  }

  function complete() {
    if (!window.confirm(
      "Mark this experiment as completed?"
    )) return;

    onUpdate(recordKey, {
      completedAt: new Date().toISOString()
    });
  }

  function reset() {
    if (!window.confirm(
      "Reset the experiment timer? Your notes will be kept."
    )) return;

    onUpdate(recordKey, {
      startedAt: null,
      completedAt: null
    });
  }

  return (
    <article className="pa811-experiment">

      <div className="pa811-experiment-top">

        <small>PERSONAL EXPERIMENT</small>

        <span
          className={
            "pa811-status " +
            (active ? "active" : "")
          }
        >
          {progress.status}
        </span>

      </div>

      <h3>Something to try.</h3>

      <Origins recordKey={recordKey} />

      {planned ? (
        <textarea
          aria-label="Your experiment"
          value={record.experiment || ""}
          maxLength={2000}
          onChange={event =>
            onUpdate(recordKey, {
              experiment: event.target.value
            })
          }
        />
      ) : (
        <p className="pa811-experiment-text">
          {record.experiment}
        </p>
      )}

      {planned ? (
        <div className="pa811-duration">

          {[1, 3, 7, 14].map(days => (
            <button
              key={days}
              aria-pressed={progress.duration === days}
              className={
                progress.duration === days
                  ? "selected"
                  : ""
              }
              onClick={() =>
                onUpdate(recordKey, {
                  duration: days
                })
              }
            >
              {days} {days === 1 ? "day" : "days"}
            </button>
          ))}

        </div>
      ) : (
        <>

          <div className="pa811-progress-label">

            <span>
              {progress.status === "Completed"
                ? "Completed"
                : `Day ${progress.day} of ${progress.duration}`}
            </span>

            <span>{progress.percent}%</span>

          </div>

          <div
            className="pa811-progress"
            role="progressbar"
            aria-label="Experiment time elapsed"
            aria-valuenow={progress.percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div style={{
              width: `${progress.percent}%`
            }} />
          </div>

          <div className="pa811-dates">
            <span>
              Started {formatDate(record.startedAt)}
            </span>
            <span>
              {record.completedAt
                ? `Completed ${formatDate(record.completedAt)}`
                : `Planned end ${formatDate(progress.end)}`}
            </span>
          </div>

        </>
      )}

      <div className="pa811-observation">

        <label>
          Your observations

          <textarea
            value={record.observation || ""}
            maxLength={10000}
            placeholder="What have you noticed?"
            onChange={event =>
              onUpdate(recordKey, {
                observation: event.target.value
              })
            }
          />

        </label>

      </div>

      <div className="pa811-actions">

        {planned && (
          <button
            className="pa811-button primary"
            disabled={!record.experiment?.trim()}
            onClick={start}
          >
            Begin experiment
          </button>
        )}

        {active && (
          <button
            className="pa811-button primary"
            onClick={complete}
          >
            Mark as completed
          </button>
        )}

        {!planned && (
          <button
            className="pa811-button"
            onClick={reset}
          >
            Reset timer
          </button>
        )}

      </div>

    </article>
  );
}

export default function PersonalArchive(props) {
  const [tab, setTab] = useState("lives");
  const [records, setRecords] = useState(readRecords);
  const [filter, setFilter] = useState("All");
  const [now, setNow] = useState(Date.now);
  const [error, setError] = useState("");

  useEffect(() => {
    const refresh = () => {
      setRecords(readRecords());
      setNow(Date.now());
    };

    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);

    const timer = window.setInterval(
      () => setNow(Date.now()),
      60000
    );

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
      window.clearInterval(timer);
    };
  }, []);

  function updateRecord(key, changes) {
    try {
      const latest = readRecords();

      if (!latest[key]) {
        setRecords(latest);
        setError("This record is no longer available.");
        return;
      }

      const next = {
        ...latest,
        [key]: {
          ...latest[key],
          ...changes,
          updatedAt: new Date().toISOString()
        }
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(next)
      );

      setRecords(next);
      setError("");
    } catch {
      setError(
        "Your changes could not be saved on this device."
      );
    }
  }

  const entries = Object.entries(records)
    .filter(([, record]) =>
      record && typeof record === "object"
    )
    .reverse();

  const letters = entries.filter(
    ([, record]) => record.letter?.trim()
  );

  const experiments = entries.filter(
    ([, record]) => record.experiment?.trim()
  );

  const activeCount = experiments.filter(
    ([, record]) =>
      getProgress(record, now).status === "In progress"
  ).length;

  const visibleExperiments = experiments.filter(
    ([, record]) =>
      filter === "All" ||
      getProgress(record, now).status === filter
  );

  const tabs = [
    {
      id: "lives",
      title: "Possible lives",
      count: props.library?.sessions?.length || 0
    },
    {
      id: "letters",
      title: "Letters",
      count: letters.length
    },
    {
      id: "experiments",
      title: "Experiments",
      count: experiments.length
    }
  ];

  return (
    <div className="pa811">

      <header className="pa811-header">

        <small>UNLIVED / YOUR COLLECTION</small>

        <h2>
          Your personal <em>archive.</em>
        </h2>

        <p>
          Possible futures, personal letters
          and things you chose to bring into real life.
        </p>

      </header>

      <nav
        className="pa811-tabs"
        aria-label="Personal archive sections"
      >

        {tabs.map(item => (
          <button
            key={item.id}
            aria-pressed={tab === item.id}
            className={
              tab === item.id ? "selected" : ""
            }
            onClick={() => setTab(item.id)}
          >
            {item.title}
            <span>{item.count}</span>
          </button>
        ))}

      </nav>

      {error && (
        <p className="pa811-error" role="alert">
          {error}
        </p>
      )}

      {tab === "lives" && (
        <SavedLives {...props} />
      )}

      {tab === "letters" && (
        <section className="pa811-collection">

          <div className="pa811-section-heading">

            <small>WORDS FROM YOUR PRESENT SELF</small>

            <h3>Letters worth keeping.</h3>

          </div>

          {!letters.length && (
            <div className="pa811-empty">
              <h3>No letters yet.</h3>
              <p>
                Write a letter to yourself in Reflect.
                It will appear here automatically.
              </p>
            </div>
          )}

          {letters.map(([key, record]) => (
            <LetterCard
              key={key}
              recordKey={key}
              record={record}
              onUpdate={updateRecord}
            />
          ))}

        </section>
      )}

      {tab === "experiments" && (
        <section className="pa811-collection">

          <div className="pa811-section-heading">

            <small>FROM POSSIBILITY TO REALITY</small>

            <h3>Small things to try.</h3>

            <p>
              {activeCount} active
              {activeCount === 1
                ? " experiment"
                : " experiments"}
            </p>

          </div>

          <div className="pa811-filters">

            {[
              "All",
              "Planned",
              "In progress",
              "Completed"
            ].map(item => (
              <button
                key={item}
                aria-pressed={filter === item}
                className={
                  filter === item ? "selected" : ""
                }
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}

          </div>

          {!visibleExperiments.length && (
            <div className="pa811-empty">
              <h3>No experiments here yet.</h3>
              <p>
                Create a small personal experiment
                in Reflect, or choose another filter.
              </p>
            </div>
          )}

          {visibleExperiments.map(([key, record]) => (
            <ExperimentCard
              key={key}
              recordKey={key}
              record={record}
              now={now}
              onUpdate={updateRecord}
            />
          ))}

        </section>
      )}

      <footer className="pa811-footer">
        Your letters and experiments are stored
        locally in this browser.
      </footer>

    </div>
  );
}
