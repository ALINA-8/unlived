import { useState } from "react";
import "./EmotionalFragments.css";

export const EMOTIONS = [
  "Peace",
  "Joy",
  "Freedom",
  "Curiosity",
  "Longing",
  "Belonging",
  "Hope",
  "Excitement",
  "Nostalgia",
  "Fear",
  "Sadness",
  "Envy",
  "Loneliness",
  "Discomfort",
  "Uncertainty"
];

export function EmotionEditor({
  fragment,
  onChange
}) {
  const [expanded, setExpanded] = useState(false);
  const [custom, setCustom] = useState("");

  const emotions = Array.isArray(fragment.emotions)
    ? fragment.emotions
    : [];

  const note = fragment.reactionNote || "";

  function toggle(emotion) {
    onChange({
      emotions: emotions.includes(emotion)
        ? emotions.filter(item => item !== emotion)
        : [...emotions, emotion]
    });
  }

  function addCustom() {
    const value = custom.trim().slice(0, 40);

    if (!value) return;

    if (!emotions.some(
      item => item.toLowerCase() === value.toLowerCase()
    )) {
      onChange({
        emotions: [...emotions, value]
      });
    }

    setCustom("");
  }

  const options = [
    ...new Set([...EMOTIONS, ...emotions])
  ];

  return (
    <div className="ef76-editor">

      {!expanded && emotions.length > 0 && (
        <div className="ef76-tags">
          {emotions.map(emotion => (
            <span key={emotion}>
              {emotion}
            </span>
          ))}
        </div>
      )}

      {!expanded && note && (
        <p className="ef76-personal-note">
          {note}
        </p>
      )}

      <button
        type="button"
        className="ef76-open"
        aria-expanded={expanded}
        onClick={() => setExpanded(value => !value)}
      >
        <span>
          {expanded
            ? "Your reaction"
            : emotions.length || note
              ? "Edit your reaction"
              : "What stayed with you?"}
        </span>

        <span>{expanded ? "−" : "+"}</span>
      </button>

      {expanded && (
        <div className="ef76-content">

          <p>
            How did this fragment make you feel?
          </p>

          <div className="ef76-options">
            {options.map(emotion => (
              <button
                type="button"
                key={emotion}
                aria-pressed={emotions.includes(emotion)}
                className={
                  emotions.includes(emotion)
                    ? "selected"
                    : ""
                }
                onClick={() => toggle(emotion)}
              >
                {emotion}
              </button>
            ))}
          </div>

          <div className="ef76-custom">
            <input
              value={custom}
              maxLength={40}
              placeholder="Something else..."
              aria-label="Your own emotion"
              onChange={event =>
                setCustom(event.target.value)
              }
              onKeyDown={event => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addCustom();
                }
              }}
            />

            <button
              type="button"
              disabled={!custom.trim()}
              onClick={addCustom}
            >
              Add
            </button>
          </div>

          <label className="ef76-note-label">
            Why did it matter to you?

            <textarea
              value={note}
              maxLength={2000}
              placeholder="I think what stayed with me was..."
              onChange={event =>
                onChange({
                  reactionNote: event.target.value
                })
              }
            />
          </label>

          <div className="ef76-footer">
            <small>
              Optional. Saved on this device.
            </small>

            <button
              type="button"
              onClick={() => setExpanded(false)}
            >
              Done
            </button>
          </div>

        </div>
      )}
    </div>
  );
}

export function EmotionOverview({
  fragments = [],
  selected,
  onSelect
}) {
  const counts = new Map();

  fragments.forEach(fragment => {
    const emotions = Array.isArray(fragment.emotions)
      ? fragment.emotions
      : [];

    new Set(emotions).forEach(emotion => {
      counts.set(
        emotion,
        (counts.get(emotion) || 0) + 1
      );
    });
  });

  const entries = [...counts.entries()]
    .sort((a, b) => b[1] - a[1]);

  if (!entries.length) return null;

  const reflected = fragments.filter(fragment =>
    fragment.emotions?.length ||
    fragment.reactionNote?.trim()
  ).length;

  return (
    <section className="ef76-overview">

      <div className="ef76-overview-heading">
        <div>
          <small>YOUR PERSONAL RESPONSES</small>

          <h3>What stayed with you.</h3>
        </div>

        <span>
          {reflected} / {fragments.length}
          {" "}reflected on
        </span>
      </div>

      <p>
        These are the feelings you chose,
        not an interpretation of who you are.
      </p>

      <div className="ef76-distribution">
        {entries.map(([emotion, count]) => (
          <button
            type="button"
            key={emotion}
            aria-pressed={selected === emotion}
            className={
              selected === emotion
                ? "selected"
                : ""
            }
            onClick={() =>
              onSelect(
                selected === emotion
                  ? ""
                  : emotion
              )
            }
          >
            <span>{emotion}</span>

            <span className="ef76-track">
              <span
                style={{
                  width: `${
                    count / fragments.length * 100
                  }%`
                }}
              />
            </span>

            <strong>{count}</strong>
          </button>
        ))}
      </div>

      {selected && (
        <button
          type="button"
          className="ef76-reset"
          onClick={() => onSelect("")}
        >
          Show all emotions ×
        </button>
      )}

    </section>
  );
}
