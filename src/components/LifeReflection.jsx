
import { useState, useEffect } from "react";
import { useFragments } from "./Fragments";
import "./LifeReflection.css";

const CRITERIA = [
  { id: "freedom", label: "Freedom" },
  { id: "connection", label: "Connection" },
  { id: "stability", label: "Stability" },
  { id: "creativity", label: "Creativity" },
  { id: "growth", label: "Growth" },
  { id: "balance", label: "Balance" }
];

const COLORS = ["#98515a", "#65795f", "#687e8b"];
const STORAGE_KEY = "unlived-reflections-v1";

function readStorage() {
  try {
    const data = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "{}"
    );
    return data && typeof data === "object" &&
      !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

function lifeKey(life) {
  return JSON.stringify([
    life.id,
    life.title,
    life.archive?.date || "",
    life.archive?.location || "",
    life.description || ""
  ]);
}

function point(index, radius) {
  const angle = index * Math.PI / 3 - Math.PI / 2;

  return {
    x: 200 + radius * Math.cos(angle),
    y: 170 + radius * Math.sin(angle)
  };
}

function polygon(values) {
  return values.map((value, index) => {
    const p = point(index, value);
    return `${p.x},${p.y}`;
  }).join(" ");
}

function RadarChart({ lives, ratings }) {
  const radius = 105;

  const complete = lives.map((life, index) => ({
    life,
    index,
    values: ratings[lifeKey(life)] || {}
  })).filter(({ values }) =>
    CRITERIA.every(c =>
      Number.isInteger(values[c.id]) &&
      values[c.id] >= 1 &&
      values[c.id] <= 5
    )
  );

  return (
    <div className="r52-chart">
      <div className="r52-card-label">
        YOUR PERSONAL PERSPECTIVE
      </div>

      <svg
        viewBox="0 0 400 340"
        role="img"
        aria-label="Comparison of personal life ratings"
      >
        {[1, 2, 3, 4, 5].map(level => (
          <polygon
            key={level}
            points={polygon(
              Array(6).fill(radius * level / 5)
            )}
            fill="none"
            stroke="#c8baaa"
            strokeWidth=".8"
          />
        ))}

        {CRITERIA.map((criterion, index) => {
          const end = point(index, radius);
          const label = point(index, radius + 33);

          return (
            <g key={criterion.id}>
              <line
                x1="200"
                y1="170"
                x2={end.x}
                y2={end.y}
                stroke="#c8baaa"
              />

              <text
                x={label.x}
                y={label.y + 4}
                textAnchor="middle"
                fontSize="11"
                fill="#75675b"
              >
                {criterion.label}
              </text>
            </g>
          );
        })}

        {complete.map(({ life, index, values }) => (
          <g key={lifeKey(life)}>
            <polygon
              points={polygon(
                CRITERIA.map(c =>
                  radius * values[c.id] / 5
                )
              )}
              fill={COLORS[index]}
              fillOpacity=".13"
              stroke={COLORS[index]}
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {CRITERIA.map((criterion, i) => {
              const p = point(
                i,
                radius * values[criterion.id] / 5
              );

              return (
                <circle
                  key={criterion.id}
                  cx={p.x}
                  cy={p.y}
                  r="3"
                  fill={COLORS[index]}
                />
              );
            })}
          </g>
        ))}
      </svg>

      <div className="r52-legend">
        {lives.map((life, index) => (
          <div key={lifeKey(life)}>
            <i style={{ background: COLORS[index] }} />
            <span>{life.title}</span>
          </div>
        ))}
      </div>

      {!complete.length && (
        <p className="r52-hint">
          Complete the six ratings for any life
          to reveal its shape.
        </p>
      )}

      <small className="r52-chart-caption">
        YOUR IMPRESSIONS, NOT AI PREDICTIONS
      </small>
    </div>
  );
}

export default function LifeReflection({
  lives = [],
  onOpenFragments
}) {
  const context = useFragments();
  const fragments = context?.fragments || [];

  const [storage, setStorage] = useState(readStorage);
  const [storageError, setStorageError] = useState(false);
  const [showJournal, setShowJournal] = useState(false);

  const availableLives = lives.slice(0, 3);

  const groupKey = JSON.stringify(
    availableLives.map(lifeKey)
  );

  const record = storage[groupKey] || {};
  const ratings = record.ratings || {};
  const priorities = record.priorities || [];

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

  function updateRecord(updater) {
    setStorage(previous => ({
      ...previous,
      [groupKey]: updater(previous[groupKey] || {})
    }));
  }

  function rate(life, criterion, value) {
    const key = lifeKey(life);

    updateRecord(previous => ({
      ...previous,
      ratings: {
        ...previous.ratings,
        [key]: {
          ...previous.ratings?.[key],
          [criterion]: value
        }
      }
    }));
  }

  function togglePriority(id) {
    updateRecord(previous => {
      const selected = previous.priorities || [];

      return {
        ...previous,
        priorities: selected.includes(id)
          ? selected.filter(value => value !== id)
          : selected.length < 3
            ? [...selected, id]
            : selected
      };
    });
  }

  function countFragments(life) {
    return fragments.filter(fragment =>
      fragment.scenarioId === life.id &&
      fragment.scenarioTitle === life.title &&
      (
        !life.archive?.location ||
        fragment.location === life.archive.location
      )
    ).length;
  }

  function reset() {
    if (!window.confirm(
      "Clear your reflection for these lives?"
    )) return;

    setStorage(previous => {
      const next = { ...previous };
      delete next[groupKey];
      return next;
    });
  }

  const total = availableLives.reduce(
    (sum, life) => sum + CRITERIA.filter(c => {
      const value = ratings[lifeKey(life)]?.[c.id];
      return Number.isInteger(value) &&
        value >= 1 && value <= 5;
    }).length,
    0
  );

  const required = availableLives.length * CRITERIA.length;

  if (!availableLives.length) return null;

  return (
    <section className="r52" id="reflection">

      <header className="r52-header">
        <div>
          <small>UNLIVED / SELF-DISCOVERY</small>

          <h2>
            What truly <em>matters?</em>
          </h2>

          <p>
            Compare how these lives felt to you.
            There is no correct answer.
          </p>
        </div>

        <div className="r52-progress">
          <span>{total} / {required} rated</span>

          <div
            className="r52-progress-track"
            role="progressbar"
            aria-label="Reflection progress"
            aria-valuemin={0}
            aria-valuemax={required}
            aria-valuenow={total}
          >
            <i style={{
              width: `${required ? total / required * 100 : 0}%`
            }} />
          </div>
        </div>
      </header>

      <div className="r52-priorities">
        <div>
          <strong>Your priorities</strong>
          <small>Choose up to three</small>
        </div>

        <div className="r52-priority-options">
          {CRITERIA.map(c => (
            <button
              type="button"
              key={c.id}
              className={
                priorities.includes(c.id) ? "active" : ""
              }
              aria-pressed={priorities.includes(c.id)}
              disabled={
                !priorities.includes(c.id) &&
                priorities.length >= 3
              }
              onClick={() => togglePriority(c.id)}
            >
              {c.label}
              {priorities.includes(c.id) ? " ✓" : " +"}
            </button>
          ))}
        </div>
      </div>

      
      <section className="priority-alignment-v62">
        <small>YOUR VALUES / YOUR PERSPECTIVE</small>

        <h3>
          {availableLives.length === 1
            ? "How does this life feel?"
            : "Alignment with your values"}
        </h3>

        <p>
          Selected priorities carry double weight.
          Complete all six ratings to reveal your score.
        </p>

        <div className="pa62-grid">
          {availableLives.map((life, index) => {
            const values = ratings[lifeKey(life)] || {};

            const complete = CRITERIA.every(c =>
              Number.isInteger(values[c.id]) &&
              values[c.id] >= 1 &&
              values[c.id] <= 5
            );

            const weight = c =>
              priorities.includes(c.id) ? 2 : 1;

            const totalWeight = CRITERIA.reduce(
              (sum, c) => sum + weight(c), 0
            );

            const score = complete
              ? CRITERIA.reduce(
                  (sum, c) =>
                    sum + values[c.id] * weight(c), 0
                ) / totalWeight
              : null;

            const strengths = CRITERIA.filter(c =>
              priorities.includes(c.id) &&
              values[c.id] >= 4
            );

            const tensions = CRITERIA.filter(c =>
              priorities.includes(c.id) &&
              values[c.id] <= 2
            );

            return (
              <article
                key={lifeKey(life)}
                className="pa62-item"
                style={{ "--life-accent": COLORS[index] }}
              >
                <small>POSSIBILITY 0{index + 1}</small>

                <h4>{life.title}</h4>

                <div className="pa62-number">
                  {complete ? score.toFixed(2) : "—"}
                  <span> / 5</span>
                </div>

                <div className="pa62-bar">
                  <i style={{
                    width: complete
                      ? (score / 5 * 100) + "%"
                      : "0%"
                  }} />
                </div>

                {complete && priorities.length > 0 && (
                  <div className="pa62-details">
                    <small>STRONG ALIGNMENT</small>
                    <p>
                      {strengths.length
                        ? strengths.map(c => c.label).join(", ")
                        : "No priority rated 4 or 5."}
                    </p>

                    <small>POSSIBLE TRADE-OFFS</small>
                    <p>
                      {tensions.length
                        ? tensions.map(c => c.label).join(", ")
                        : "No priority rated below 3."}
                    </p>
                  </div>
                )}

                {!complete && (
                  <p>Waiting for your ratings.</p>
                )}
              </article>
            );
          })}
        </div>

        <footer>
          Based on your personal impressions,
          not AI predictions or recommendations.
        </footer>
      </section>

      <div className="r52-comparison">

        <div className="r52-table-card">
          <div className="r52-card-label">
            {availableLives.length === 1 ? "REFLECT ON THIS LIFE" : "COMPARE YOUR POSSIBILITIES"}
          </div>

          <div className="r52-table-scroll">
            <table className="r52-table">
              <thead>
                <tr>
                  <th>Value</th>

                  {availableLives.map((life, index) => (
                    <th key={lifeKey(life)}>
                      <small style={{ color: COLORS[index] }}>
                        LIFE 0{index + 1}
                      </small>

                      <strong>{life.title}</strong>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {CRITERIA.map(c => (
                  <tr key={c.id}>
                    <th scope="row">
                      {c.label}

                      {priorities.includes(c.id) && (
                        <span className="r52-priority-star">
                          ✦
                        </span>
                      )}
                    </th>

                    {availableLives.map((life, index) => (
                      <td key={lifeKey(life)}>
                        <select
                          aria-label={`${life.title}: ${c.label}`}
                          value={
                            ratings[lifeKey(life)]?.[c.id] || ""
                          }
                          style={{
                            "--life-color": COLORS[index]
                          }}
                          onChange={event =>
                            rate(
                              life,
                              c.id,
                              Number(event.target.value)
                            )
                          }
                        >
                          <option value="" disabled>—</option>

                          {[1, 2, 3, 4, 5].map(value => (
                            <option key={value} value={value}>
                              {value}
                            </option>
                          ))}
                        </select>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>

              <tfoot>
                <tr>
                  <th>Fragments</th>

                  {availableLives.map((life, index) => (
                    <td
                      key={lifeKey(life)}
                      style={{ color: COLORS[index] }}
                    >
                      {countFragments(life)}
                    </td>
                  ))}
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="r52-table-footer">
            <span>1 — Very little · 5 — Very much</span>

            <button
              type="button"
              onClick={onOpenFragments}
              disabled={!onOpenFragments}
            >
              View fragments ↗
            </button>
          </div>

          <p className="r52-hint">
            More saved fragments do not necessarily
            mean a stronger preference.
          </p>
        </div>

        <RadarChart
          lives={availableLives}
          ratings={ratings}
        />
      </div>

      <div className="r52-journal">
        <button
          type="button"
          className="r52-journal-toggle"
          aria-expanded={showJournal}
          onClick={() => setShowJournal(value => !value)}
        >
          <div>
            <small>BRING IT BACK TO REALITY</small>
            <strong>Your personal reflection</strong>
          </div>

          <span>{showJournal ? "−" : "+"}</span>
        </button>

        {showJournal && (
          <div className="r52-journal-content">
            <label htmlFor="r52-thoughts">
              What did you discover about yourself?
            </label>

            <textarea
              id="r52-thoughts"
              rows={3}
              value={record.reflection || ""}
              placeholder="Perhaps I realised..."
              onChange={event => {
                const value = event.target.value;

                updateRecord(previous => ({
                  ...previous,
                  reflection: value
                }));
              }}
            />

            <label htmlFor="r52-next-step">
              What is one small step you could take now?
            </label>

            <textarea
              id="r52-next-step"
              rows={2}
              value={record.nextStep || ""}
              placeholder="This week, I could..."
              onChange={event => {
                const value = event.target.value;

                updateRecord(previous => ({
                  ...previous,
                  nextStep: value
                }));
              }}
            />
          </div>
        )}
      </div>

      <footer className="r52-footer">
        <span role="status">
          {storageError
            ? "Unable to save on this device"
            : "✓ Saved on this device"}
        </span>

        <button type="button" onClick={reset}>
          Reset reflection
        </button>
      </footer>

      <div className="r52-ending">
        You don't have to choose an entire life.
        <em> Take something from each.</em>
      </div>

    </section>
  );
}
