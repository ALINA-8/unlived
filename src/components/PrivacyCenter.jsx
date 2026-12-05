import { clearPersistentPhotos } from "../persistentPhotos";
import { useState, useEffect, useRef } from "react";
import "./PrivacyCenter.css";

const GROUPS = [
  {
    id: "lives",
    title: "Saved lives",
    match: key => /saved|library|session/i.test(key)
  },
  {
    id: "fragments",
    title: "Fragments and emotional reactions",
    match: key => /fragment/i.test(key)
  },
  {
    id: "reflections",
    title: "Personal reflections",
    match: key => /reflection|priorit/i.test(key)
  },
  {
    id: "letters",
    title: "Letters and experiments",
    match: key => /return|letter|experiment/i.test(key)
  }
];

function getKeys() {
  const keys = [];

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);

    if (key && /^unlived[-_]/i.test(key)) {
      keys.push(key);
    }
  }

  return keys.sort();
}

function getGroupKeys(group) {
  return getKeys().filter(key => {
    const owner = GROUPS.find(
      item => item.match(key)
    );

    return owner?.id === group.id;
  });
}

function exportData() {
  const records = {};

  getKeys().forEach(key => {
    const value = localStorage.getItem(key);

    try {
      records[key] = JSON.parse(value);
    } catch {
      records[key] = value;
    }
  });

  const data = {
    format: "UNLIVED_PERSONAL_DATA",
    version: 1,
    exportedAt: new Date().toISOString(),
    records
  };

  const blob = new Blob(
    [JSON.stringify(data, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;

  link.download =
    "unlived-personal-data-" +
    new Date().toISOString().slice(0, 10) +
    ".json";

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

export default function PrivacyCenter() {
  const [opened, setOpened] = useState(false);
  const [message, setMessage] = useState("");
  const dialog = useRef(null);

  useEffect(() => {
    if (opened && !dialog.current?.open) {
      dialog.current?.showModal();
    }

    if (!opened && dialog.current?.open) {
      dialog.current?.close();
    }
  }, [opened]);

  async function removeGroup(group) {
    try {
      const keys = getGroupKeys(group);

      if (!keys.length) {
        setMessage("No stored data in this category.");
        return;
      }

      if (!window.confirm(
        `Delete ${group.title.toLowerCase()}? ` +
        "This cannot be undone."
      )) return;

      keys.forEach(key =>
        localStorage.removeItem(key)
      );

      if (group.id === "lives") {
        await clearPersistentPhotos();
      }

      window.location.reload();

    } catch {
      setMessage("Unable to delete local data.");
    }
  }

  async function removeAll() {
    if (!window.confirm(
      "Delete all local UNLIVED data? " +
      "Saved lives, fragments, reactions, letters " +
      "and experiments may be permanently lost."
    )) return;

    try {
      getKeys().forEach(key =>
        localStorage.removeItem(key)
      );

      await clearPersistentPhotos();

      window.location.reload();

    } catch {
      setMessage("Unable to delete local data.");
    }
  }

  function download() {
    try {
      exportData();
      setMessage(
        "Your export has been prepared. " +
        "Keep it somewhere private."
      );
    } catch {
      setMessage("Unable to export your data.");
    }
  }

  return (
    <>
      <footer className="pc79-footer">
        <span>
          UNLIVED — imagined lives, real reflections.
        </span>

        <button
          type="button"
          onClick={() => {
            setMessage("");
            setOpened(true);
          }}
        >
          Privacy & data
        </button>
      </footer>

      <dialog
        ref={dialog}
        className="pc79-dialog"
        aria-labelledby="pc79-title"
        onClose={() => setOpened(false)}
        onClick={event => {
          if (event.target === dialog.current) {
            setOpened(false);
          }
        }}
      >
        <div className="pc79-content">

          <header className="pc79-header">
            <small>UNLIVED / PRIVACY</small>

            <button
              type="button"
              aria-label="Close privacy center"
              onClick={() => setOpened(false)}
            >
              ×
            </button>
          </header>

          <h2 id="pc79-title">
            Your data. Your choice.
          </h2>

          <p>
            Understand what is stored,
            what is shared and what you can remove.
          </p>

          <section>
            <h3>Stored on this device</h3>

            <p>
              Saved lives, fragments, personal reactions,
              ratings, letters and experiments are
              stored locally in your browser.
              They are not encrypted by UNLIVED.
            </p>

            <h3>External AI services</h3>

            <p>
              Your life-generation input is sent to
              Google Gemini to create fictional archives.
              Optional fragment analysis sends fragment
              texts, emotions and personal reactions
              only after you agree.
            </p>

            <h3>Photography providers</h3>

            <p>
              Generated image-search queries may be sent
              to external photography providers.
              External images may also be loaded
              directly from their servers.
            </p>

            <h3>What UNLIVED is not</h3>

            <p>
              UNLIVED does not predict your future,
              diagnose psychological conditions or
              determine which life is right for you.
              Its archives are fictional possibilities.
            </p>

            <p>
              Avoid entering passwords, identifying
              information or sensitive details that
              you do not want to share with external
              services.
            </p>
          </section>

          <section className="pc79-management">

            <small>LOCAL DATA MANAGEMENT</small>

            <h3>Manage your collection</h3>

            {GROUPS.map(group => (
              <div
                className="pc79-data-row"
                key={group.id}
              >
                <span>{group.title}</span>

                <button
                  type="button"
                  onClick={() => removeGroup(group)}
                >
                  Delete
                </button>
              </div>
            ))}

            <button
              type="button"
              className="pc79-export"
              onClick={download}
            >
              Export my data ↓
            </button>

            <p className="pc79-small">
              Your export may contain private reflections.
              It is a readable, unencrypted JSON file.
            </p>

            <button
              type="button"
              className="pc79-delete-all"
              onClick={removeAll}
            >
              Delete all local UNLIVED data
            </button>

            <p className="pc79-small">
              Local deletion does not remove previously
              submitted data from external providers,
              downloaded exports or server-side files.
            </p>

            {message && (
              <p role="status">{message}</p>
            )}

          </section>

        </div>
      </dialog>
    </>
  );
}
