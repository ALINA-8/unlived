import PersonalArchive from "./components/PersonalArchive";
import PrivacyCenter from "./components/PrivacyCenter";
// ARCHIVE READINESS 6.6
import ReflectionDock from "./components/ReflectionDock";

import { useState, useEffect, useRef } from "react";

import FutureHorizon from "./components/FutureHorizon";
import LifeArchive from "./components/LifeArchive";
import LifeReflection from "./components/Reflection78";
import ProgressiveLives from "./components/ProgressiveLives";

import Fragments, {
  FragmentsProvider
} from "./components/Fragments";

import SavedLives, {
  useSavedLives
} from "./components/SavedLives";

import HackathonDemo from "./components/HackathonDemo";
import useProgressiveLives from "./useProgressiveLives";

import {
  getHackathonLives,
  DEMO_SETTINGS
} from "./data/hackathonDemo";

import "./App.css";
import "./FinalPolish.css";
import "./Workspace.css";
import "./Workspace52.css";
import "./FinalExperience81.css";
import "./Release90.css";


const DEFAULT_SETTINGS = {
  explorationMode: "decision",
  decision: "",
  firstOption: "",
  secondOption: "",
  interests: "",
  horizonMonths: 12
};

function AppContent() {
  const library = useSavedLives();
  const progressive = useProgressiveLives();

  const {
    slots,
    lives,
    running,
    error: generationError,
    duration,
    selectedId,
    selectedLife,
    setSelectedId,
    generate,
    cancel,
    restore
  } = progressive;

  const [screen, setScreen] = useState("home");

  const [settings, setSettings] = useState({
    ...DEFAULT_SETTINGS,
    ...library.activeSession?.settings
  });

  const [archiveSettings, setArchiveSettings] =
    useState({
      ...DEFAULT_SETTINGS,
      ...library.activeSession?.settings
    });

  const [archiveKey, setArchiveKey] = useState(
    library.activeSession?.id || "initial"
  );

  const [started, setStarted] = useState(
    Boolean(library.activeSession)
  );

  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [isDemo, setIsDemo] = useState(false);

  const pendingSave = useRef(null);
  const initialized = useRef(false);

  function navigate(nextScreen) {
    if (nextScreen === "reflection" && running) {
      return;
    }

    setScreen(nextScreen);

    requestAnimationFrame(() => {
      window.scrollTo({
        top: 0,
        behavior: "instant"
      });
    });
  }

  useEffect(() => {
    if (initialized.current) return;

    initialized.current = true;

    if (library.activeSession?.lives) {
      restore(library.activeSession.lives);
    }
  }, []);

  useEffect(() => {
    if (running || !pendingSave.current) return;

    const request = pendingSave.current;
    pendingSave.current = null;

    if (lives.length === 0) {
      return;
    }

    try {
      const session = library.saveSession(
        lives,
        request.settings
      );

      setNotice(
        session
          ? "Your archives have been saved."
          : "Archives are available in this session."
      );
    } catch {
      setNotice(
        "Unable to save locally. Export your archives before closing."
      );
    }
  }, [running, lives]);

  function updateSetting(name, value) {
    setSettings(previous => ({
      ...previous,
      [name]: value
    }));

    setFormError("");
  }

  function openScenario(scenario) {
    if (!scenario) return;

    const slot = slots.find(
      item => item.id === scenario.id
    );

    if (
      running &&
      slot &&
      !slot.photosReady &&
      slot.status !== "ready"
    ) {
      return;
    }

    setSelectedId(scenario.id);
    navigate("archive");
  }

  function closeScenario() {
    setSelectedId(null);
    navigate("explore");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (running) return;

    if (
      settings.explorationMode === "decision" &&
      (
        !settings.decision.trim() ||
        !settings.firstOption.trim() ||
        !settings.secondOption.trim()
      )
    ) {
      setFormError(
        "Describe your decision and both options."
      );
      return;
    }

    if (
      settings.explorationMode === "explore" &&
      !settings.interests.trim()
    ) {
      setFormError(
        "Describe what you would like to explore."
      );
      return;
    }

    const input = {
      ...settings,
      lifeCount: settings.explorationMode === "explore"
        ? (Number(settings.lifeCount) === 2 ? 2 : 1)
        : (Number(settings.lifeCount) === 3 ? 3 : 2)
    };

    setFormError("");
    setNotice("");
    setIsDemo(false);

    library.deactivateSession();

    setArchiveSettings(input);
    setArchiveKey(`generation-${Date.now()}`);

    pendingSave.current = {
      settings: input
    };

    setStarted(true);

    const generation = generate(input);

    navigate("explore");

    await generation;
  }

  function handleCancel() {
    pendingSave.current = null;
    cancel();

    setNotice(
      "Generation stopped. Available archives have been kept."
    );
  }

  function handleDemo() {
    if (running) return;

    pendingSave.current = null;

    library.deactivateSession();

    restore(getHackathonLives());

    const demoSettings = {
      ...DEFAULT_SETTINGS,
      ...DEMO_SETTINGS
    };

    setSettings(demoSettings);
    setArchiveSettings(demoSettings);
    setArchiveKey(`demo-${Date.now()}`);

    setStarted(true);
    setIsDemo(true);
    setFormError("");
    setNotice("");

    navigate("explore");
  }

  function handleRestore(id) {
    if (running) return;

    const session = library.activateSession(id);

    if (!session) return;

    pendingSave.current = null;

    restore(session.lives);

    const restoredSettings = {
      ...DEFAULT_SETTINGS,
      ...session.settings
    };

    setSettings(restoredSettings);
    setArchiveSettings(restoredSettings);
    setArchiveKey(session.id);

    setStarted(true);
    setIsDemo(false);
    setNotice("");
    setFormError("");

    navigate("explore");
  }

  function handleDelete(id) {
    if (running) return;

    library.deleteSession(id);

    if (library.activeId === id) {
      setNotice(
        "Removed from your library. The open archive is still available."
      );
    }
  }

  function handleClear() {
    if (running) return;

    library.clearLibrary();
    setNotice("Your saved library has been cleared.");
  }

  function handleOpenArchive(
    importedLives,
    importedSettings,
    source
  ) {
    if (running) return;

    if (source === "demo") {
      handleDemo();
      return;
    }

    if (
      !Array.isArray(importedLives) ||
      (importedLives.length < 1 || importedLives.length > 3)
    ) {
      throw new Error(
        "The archive must contain one to three lives."
      );
    }

    const ids = new Set(
      importedLives.map(life => life.id)
    );

    if (
      ids.size !== importedLives.length ||
      ![...ids].every(id => ["A", "B", "C"].includes(id))
    ) {
      throw new Error(
        "The archive contains invalid life identifiers."
      );
    }

    const nextSettings = {
      ...DEFAULT_SETTINGS,
      ...importedSettings
    };

    const session = library.saveSession(
      importedLives,
      nextSettings
    );

    if (!session) {
      throw new Error(
        "Unable to import this archive."
      );
    }

    pendingSave.current = null;

    restore(importedLives);

    setSettings(nextSettings);
    setArchiveSettings(nextSettings);
    setArchiveKey(session.id);

    setStarted(true);
    setIsDemo(false);
    setNotice("");
    setFormError("");

    navigate("explore");
  }

  const exportableLives =
    lives.length > 0 &&
    lives.every(life => life.archive)
      ? lives
      : [];

  const activeNav =
    screen === "archive"
      ? "explore"
      : screen;

  return (
    <main className="website workspace workspace-v52 workspace-v81">

      <nav className="workspace-nav">

        <button
          className="workspace-logo"
          onClick={() => navigate("home")}
        >
          UNLIVED<span>.</span>
        </button>

        <div className="workspace-nav-links">

          {[
            ["create", "Create"],
            ["explore", "Archives"],
            ["fragments", "Fragments"],
            ["reflection", "Reflect"],
            ["library", "Library"]
          ].map(([id, label]) => (
            <button
              key={id}
              className={
                activeNav === id ? "active" : ""
              }
              aria-current={activeNav === id ? "page" : undefined}
              disabled={
                id === "reflection" &&
                (running || lives.length === 0)
              }
              onClick={() => navigate(id)}
            >
              {label}

              {id === "library" &&
                library.sessions.length > 0 && (
                  <small>
                    {library.sessions.length}
                  </small>
                )}

              {id === "explore" && running && (
                <i className="workspace-running-dot" />
              )}
            </button>
          ))}

          <button
            className="workspace-demo-link"
            onClick={handleDemo}
            disabled={running}
          >
            Demo ↗
          </button>

        </div>
      </nav>

      <div className="workspace-main">

        {/* HOME */}

        {screen === "home" && (
          <section className="hero workspace-hero">

            <div className="hero-image" />
            <div className="hero-overlay" />

            <div className="hero-content">

              <div className="eyebrow">
                <span className="live-dot" />
                AN ARCHIVE OF POSSIBLE FUTURES
              </div>

              <h1>
                YOUR FUTURE
                <br />
                IS NOT
                <br />
                <span>PREWRITTEN.</span>
              </h1>

              <div className="hero-bottom">

                <p className="hero-description">
                  Step inside the lives you could live.
                  Discover what feels meaningful before
                  deciding what comes next.
                </p>

                <div className="workspace-hero-actions">

                  <button
                    className="explore-button"
                    onClick={() => navigate("create")}
                  >
                    EXPLORE YOUR FUTURES
                    <span className="button-arrow">↗</span>
                  </button>

                  <button
                    className="workspace-text-button"
                    onClick={handleDemo}
                    disabled={running}
                  >
                    Open a sample archive ↗
                  </button>

                  {started && (
                    <button
                      className="workspace-text-button"
                      onClick={() => navigate("explore")}
                    >
                      Return to your archives ↗
                    </button>
                  )}

                </div>
              </div>
            </div>

            <div className="hero-caption">
              <span>UNLIVED / 001</span>
              <span>FICTION, NOT PREDICTION</span>
            </div>

          </section>
        )}

        {screen === "home" && (
          <section className="experience81-intro">
            <div className="experience81-intro-heading">
              <small>THE EXPERIENCE</small>
              <h2>
                Not a prediction.
                <em> A possibility.</em>
              </h2>
            </div>

            <div className="experience81-steps">

              <article>
                <span>01</span>
                <h3>Imagine.</h3>
                <p>
                  Begin with a decision, a curiosity
                  or a different way of living.
                </p>
              </article>

              <article>
                <span>02</span>
                <h3>Inhabit.</h3>
                <p>
                  Open a future phone. Read its messages.
                  Discover the objects inside an envelope.
                </p>
              </article>

              <article>
                <span>03</span>
                <h3>Reflect.</h3>
                <p>
                  Keep the moments that matter and
                  bring something back into your real life.
                </p>
              </article>

            </div>

            <button
              className="experience81-demo"
              onClick={handleDemo}
              disabled={running}
            >
              <span>
                <small>READY TO EXPLORE</small>
                <strong>Open the sample lives</strong>
                <span>
                  No AI generation or waiting required.
                </span>
              </span>
              <span aria-hidden="true">↗</span>
            </button>
          </section>
        )}

        {/* CREATE */}

        {screen === "create" && (
          <section
            className="create-section workspace-create"
            id="create"
          >

            <div className="section-label">
              <span>01 / CREATE</span>
              <span>YOUR STARTING POINT</span>
            </div>

            <div className="create-heading">
              <h2>
                What if
                <span> you chose differently?</span>
              </h2>
            </div>

            <div className="mode-selector">

              {[
                {
                  id: "decision",
                  number: "01",
                  title: "I HAVE A DECISION",
                  description:
                    "Explore two or three possible directions."
                },
                {
                  id: "explore",
                  number: "02",
                  title: "I WANT TO EXPLORE",
                  description:
                    "Explore a life shaped by your interests."
                }
              ].map(mode => (
                <button
                  key={mode.id}
                  type="button"
                  disabled={running}
                  className={
                    "mode-card " +
                    (
                      settings.explorationMode === mode.id
                        ? "active"
                        : ""
                    )
                  }
                  onClick={() =>
                    updateSetting(
                      "explorationMode",
                      mode.id
                    )
                  }
                >
                  <span className="mode-number">
                    {mode.number}
                  </span>

                  <span className="mode-title">
                    {mode.title}
                  </span>

                  <span className="mode-description">
                    {mode.description}
                  </span>

                  <span className="mode-arrow">↗</span>
                </button>
              ))}

            </div>

            <form
              className="create-form"
              onSubmit={handleSubmit}
            >

              {settings.explorationMode === "decision" ? (
                <>
                  <label htmlFor="decision">
                    WHAT DECISION ARE YOU FACING?
                  </label>

                  <textarea
                    id="decision"
                    value={settings.decision}
                    placeholder="Describe your current situation..."
                    onChange={event =>
                      updateSetting(
                        "decision",
                        event.target.value
                      )
                    }
                    disabled={running}
                    required
                  />

                  <div className="form-two-columns">

                    <div>
                      <label htmlFor="option-a">
                        FIRST POSSIBILITY
                      </label>

                      <input
                        id="option-a"
                        value={settings.firstOption}
                        placeholder="Move abroad"
                        onChange={event =>
                          updateSetting(
                            "firstOption",
                            event.target.value
                          )
                        }
                        disabled={running}
                        required
                      />
                    </div>

                    <div>
                      <label htmlFor="option-b">
                        SECOND POSSIBILITY
                      </label>

                      <input
                        id="option-b"
                        value={settings.secondOption}
                        placeholder="Start my own business"
                        onChange={event =>
                          updateSetting(
                            "secondOption",
                            event.target.value
                          )
                        }
                        disabled={running}
                        required
                      />
                    </div>

                  </div>

                  <div className="workspace-third-path">
                    <span>03</span>

                    <div>
                      <strong>The unchanged path</strong>
                      <p>
                        What if you continue your current life?
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <label htmlFor="exploration">
                    WHAT WOULD YOU LIKE TO EXPLORE?
                  </label>

                  <textarea
                    id="exploration"
                    value={settings.interests}
                    placeholder="Your interests, ambitions or a life you are curious about..."
                    onChange={event =>
                      updateSetting(
                        "interests",
                        event.target.value
                      )
                    }
                    disabled={running}
                    required
                  />
                </>
              )}

              <div className="life-count-control">
                <label>NUMBER OF POSSIBLE LIVES</label>

                <div className="life-count-options">
                  {(settings.explorationMode === "explore"
                    ? [1, 2]
                    : [2, 3]
                  ).map(count => {
                    const current =
                      settings.explorationMode === "explore"
                        ? (Number(settings.lifeCount) === 2 ? 2 : 1)
                        : (Number(settings.lifeCount) === 3 ? 3 : 2);

                    return (
                      <button
                        key={count}
                        type="button"
                        disabled={running}
                        aria-pressed={current === count}
                        className={current === count ? "active" : ""}
                        onClick={() => updateSetting("lifeCount", count)}
                      >
                        <strong>{count}</strong>
                        <span>{count === 1 ? "Life" : "Lives"}</span>
                      </button>
                    );
                  })}
                </div>

                <p>
                  {settings.explorationMode === "explore"
                    ? "Explore one life deeply or imagine two variations."
                    : "Compare two choices or include a third unchanged path."}
                </p>
              </div>

              <FutureHorizon
                value={settings.horizonMonths}
                onChange={value => {
                  if (!running) {
                    updateSetting("horizonMonths", value);
                  }
                }}
              />

              <button
                type="submit"
                className="submit-button"
                disabled={running}
              >
                {running
                  ? "CREATING YOUR ARCHIVES…"
                  : "DISCOVER YOUR FUTURES"}

                <span>↗</span>
              </button>

              <p className="workspace-privacy">
                Use non-sensitive details. Your input is
                sent to Google Gemini. Completed archives
                are saved in this browser.
              </p>

              {formError && (
                <div
                  className="workspace-error"
                  role="alert"
                >
                  {formError}
                </div>
              )}

              {running && (
                <button
                  type="button"
                  className="workspace-text-button"
                  onClick={() => navigate("explore")}
                >
                  View generation progress ↗
                </button>
              )}

            </form>
          </section>
        )}

        {/* EXPLORE */}

        {screen === "explore" && (
          <div className="workspace-results">

            <div className="workspace-results-label">
              <span>02 / EXPLORE</span>

              <span>
                {isDemo
                  ? "PREPARED DEMONSTRATION"
                  : "PERSONAL ARCHIVES"}
              </span>
            </div>

            {started ? (
              <>
                <ProgressiveLives
                  slots={slots}
                  running={running}
                  selectedId={selectedId}
                  onSelect={openScenario}
                  onCancel={handleCancel}
                  error={generationError}
                  duration={duration}
                />

                {lives.length > 0 && (
                  <div className="workspace-archive-actions">

                    <button
                      onClick={() => navigate("create")}
                    >
                      New exploration ↗
                    </button>

                    <div className="workspace-secondary-actions">

                      <button
                        onClick={() => navigate("transfer")}
                        disabled={
                          running ||
                          exportableLives.length === 0
                        }
                      >
                        Export ↗
                      </button>

                      {exportableLives.length > 0 && (
                        <button
                          className="workspace-reflect-button"
                          onClick={() =>
                            navigate("reflection")
                          }
                        >
                          Compare & reflect ↗
                        </button>
                      )}

                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="workspace-empty">

                <small>YOUR ARCHIVE IS EMPTY</small>

                <h2>
                  Your possible lives
                  <br />
                  are waiting.
                </h2>

                <p>
                  Start a new exploration or open the demo.
                </p>

                <div className="workspace-empty-actions">
                  <button
                    onClick={() => navigate("create")}
                  >
                    Create your futures ↗
                  </button>

                  <button onClick={handleDemo}>
                    Open demo ↗
                  </button>
                </div>

              </div>
            )}

          </div>
        )}

        {/* ARCHIVE */}

        {selectedLife && (
          <div
            className="workspace-archive-screen"
            hidden={screen !== "archive"}
          >

            <div className="workspace-screen-toolbar">

              <button onClick={closeScenario}>
                ← All possibilities
              </button>

              <div className="workspace-life-switch">

                {lives.filter(life =>
      !running ||
      slots.some(slot =>
        slot.id === life.id &&
        (slot.photosReady || slot.status === "ready")
      )
    ).map(life => (
                  <button
                    key={life.id}
                    className={
                      selectedId === life.id
                        ? "active"
                        : ""
                    }
                    onClick={() => openScenario(life)}
                  >
                    Life {life.id}
                  </button>
                ))}

              </div>

              {exportableLives.length > 0 && (
                <button
                  disabled={running}
                  onClick={() => navigate("reflection")}
                >
                  Reflect ↗
                </button>
              )}

            </div>

            <LifeArchive
              key={`${archiveKey}-${selectedLife.id}`}
              scenario={selectedLife}
              onClose={closeScenario}
            />

          </div>
        )}

        {screen === "archive" && !selectedLife && (
          <div className="workspace-empty">
            <h2>No archive selected.</h2>

            <button onClick={() => navigate("explore")}>
              ← All possibilities
            </button>
          </div>
        )}

        {/* REFLECTION */}

        {screen === "reflection" &&
          lives.length > 0 && (
            <div className="workspace-reflection">

              <div className="workspace-screen-toolbar">

                <button
                  onClick={() => navigate("explore")}
                >
                  ← All possibilities
                </button>

                <span>03 / REFLECT</span>

                <button
                  onClick={() => navigate("fragments")}
                >
                  Fragments ↗
                </button>

              </div>

              <LifeReflection
                key={archiveKey}
                lives={lives}
                onOpenFragments={() =>
                  navigate("fragments")
                }
              />

            </div>
          )}

        {/* FRAGMENTS */}

        {screen === "fragments" && (
          <section className="workspace-panel">

            <div className="workspace-screen-toolbar">
              <button
                onClick={() =>
                  navigate(
                    selectedLife ? "archive" : "explore"
                  )
                }
              >
                ← Back to exploration
              </button>

              <span>YOUR COLLECTION</span>
            </div>

            <Fragments />

          </section>
        )}

        {/* LIBRARY */}

        {screen === "library" && (
          <section className="workspace-panel">

            <div className="workspace-screen-toolbar">
              <span>YOUR SAVED ARCHIVES</span>

              <button
                onClick={() => navigate("transfer")}
              >
                Import / Export ↗
              </button>
            </div>

            <PersonalArchive
              library={library}
              onRestore={handleRestore}
              onDemo={handleDemo}
              onDelete={handleDelete}
              onClear={handleClear}
              disabled={running}
            />

          </section>
        )}

        {/* IMPORT / EXPORT */}

        {screen === "transfer" && (
          <section className="workspace-panel">

            <div className="workspace-screen-toolbar">

              <button
                onClick={() => navigate("library")}
              >
                ← Library
              </button>

              <span>ARCHIVE TRANSFER</span>

            </div>

            <HackathonDemo
              lives={exportableLives}
              settings={archiveSettings}
              onOpenArchive={handleOpenArchive}
              disabled={running}
            />

          </section>
        )}

      </div>

      {notice && screen !== "home" && (
        <p className="workspace-notice" role="status">
          {notice}
        </p>
      )}

      {library.storageError && (
        <p className="workspace-storage-warning">
          Local storage is unavailable.
          Export completed archives before reloading.
        </p>
      )}

      <footer className="footer workspace-footer">

        <button
          className="workspace-logo"
          onClick={() => navigate("home")}
        >
          UNLIVED<span>.</span>
        </button>

        <span>
          Possible futures. Not predictions.
        </span>

        <button
          onClick={() => navigate("transfer")}
        >
          Import / Export
        </button>

        <span>© 2026 UNLIVED</span>

      </footer>

    
      {["explore", "archive", "reflection"].includes(screen) &&
        lives.length > 0 && (
          <ReflectionDock
            lives={
      lives.filter(life =>
        !running ||
        slots.some(slot =>
          slot.id === life.id &&
          (slot.photosReady || slot.status === "ready")
        )
      )
    }
            selectedId={selectedId}
            reflecting={screen === "reflection"}
            running={running}
            onSelect={openScenario}
            onReflect={() => navigate("reflection")}
            onBack={() => navigate("explore")}
          />
        )}
  <PrivacyCenter />
      </main>
  );
}

export default function App() {
  return (
    <FragmentsProvider>
      <AppContent />
    </FragmentsProvider>
  );
}
