import { useState } from "react";
import "./FragmentsIntelligence.css";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:3001";

export default function FragmentsIntelligence({
  fragments = []
}) {
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [analyzedFragments, setAnalyzedFragments] =
    useState([]);
  const [error, setError] = useState("");

  const available = fragments.slice(0, 30);

  const reflected = available.filter(fragment =>
    fragment.emotions?.length ||
    fragment.reactionNote?.trim()
  ).length;

  async function analyze() {
    if (
      loading ||
      !consent ||
      available.length < 3
    ) return;

    setLoading(true);
    setError("");

    const snapshot = available.map(fragment => ({
      scenarioTitle: fragment.scenarioTitle,
      location: fragment.location,
      type: fragment.type,
      title: fragment.title,
      text: String(fragment.text || "").slice(0, 1500),
      emotions: fragment.emotions || [],
      reactionNote: String(
        fragment.reactionNote || ""
      ).slice(0, 2000)
    }));

    try {
      const response = await fetch(
        `${API_URL}/api/analyze-fragments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            fragments: snapshot,
            consent: true
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Could not prepare reflection."
        );
      }

      setAnalyzedFragments(snapshot);
      setAnalysis(data.analysis);

    } catch (error) {
      setError(
        error.message || "Something went wrong."
      );

    } finally {
      setLoading(false);
    }
  }

  function renderEvidence(ids = []) {
    const evidence = ids
      .map(id => analyzedFragments[id - 1])
      .filter(Boolean);

    if (!evidence.length) return null;

    return (
      <div className="fi77-evidence">
        <small>CONNECTED FRAGMENTS</small>

        {evidence.map((fragment, index) => (
          <div
            className="fi77-evidence-item"
            key={index}
          >
            <strong>{fragment.title}</strong>

            <span>
              {[
                fragment.scenarioTitle,
                fragment.location
              ].filter(Boolean).join(" · ")}
            </span>

            {fragment.emotions?.length > 0 && (
              <div className="fi77-tags">
                {fragment.emotions.map(emotion => (
                  <span key={emotion}>
                    {emotion}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  function renderTheme(theme, index) {
    return (
      <article
        className="fi77-theme"
        key={index}
      >
        <small>
          POSSIBLE PATTERN / {String(index + 1).padStart(2, "0")}
        </small>

        <h3>{theme.title}</h3>

        <p>{theme.observation}</p>

        {renderEvidence(theme.fragmentIds)}
      </article>
    );
  }

  return (
    <section className="fi77">

      <header className="fi77-heading">
        <small>PERSONAL REFLECTION / UNLIVED</small>

        <h2>Between the fragments.</h2>

        <p>
          Discover what your saved moments
          might have in common.
        </p>
      </header>

      <div className="fi77-stats">
        <div>
          <strong>{available.length}</strong>
          <span>Saved fragments</span>
        </div>

        <div>
          <strong>{reflected}</strong>
          <span>Personal reactions</span>
        </div>
      </div>

      {available.length < 3 ? (
        <div className="fi77-empty">
          <p>
            Keep at least three fragments
            that matter to you.
          </p>

          <small>
            They can come from one life
            or several different lives.
          </small>
        </div>
      ) : (
        <>
          {!analysis && (
            <div className="fi77-intro">
              <p>
                There may be something connecting
                the moments you chose to keep.
              </p>

              <p>
                This reflection explores possible
                patterns, without deciding which
                life is right for you.
              </p>
            </div>
          )}

          <label className="fi77-consent">
            <input
              type="checkbox"
              checked={consent}
              disabled={loading}
              onChange={event =>
                setConsent(event.target.checked)
              }
            />

            <span>
              I agree to send my selected fragment
              texts, emotions and personal reactions
              to Google's Gemini API for this analysis.
            </span>
          </label>

          <button
            type="button"
            className="fi77-analyze"
            disabled={!consent || loading}
            onClick={analyze}
          >
            {loading
              ? "Finding connections..."
              : analysis
                ? "Create a new reflection"
                : "Explore my fragments"}
          </button>

          {loading && (
            <div
              className="fi77-loading"
              role="status"
            >
              <span />
              <p>Looking for shared themes.</p>
            </div>
          )}

          {error && (
            <p className="fi77-error" role="alert">
              {error}
            </p>
          )}
        </>
      )}

      {analysis && (
        <div className="fi77-results">

          <div className="fi77-result-header">
            <small>
              A REFLECTION, NOT A CONCLUSION
            </small>

            <h2>What stayed with you.</h2>

            <p>{analysis.introduction}</p>

            <small>
              Based on {analyzedFragments.length}
              {" "}fragments from your last analysis.
            </small>
          </div>

          {analysis.themes.map(renderTheme)}

          {analysis.tension && (
            <article className="fi77-theme fi77-tension">
              <small>A POSSIBLE TENSION</small>

              <h3>{analysis.tension.title}</h3>

              <p>
                {analysis.tension.observation}
              </p>

              {renderEvidence(
                analysis.tension.fragmentIds
              )}
            </article>
          )}

          {analysis.questions.length > 0 && (
            <div className="fi77-questions">
              <small>QUESTIONS TO KEEP</small>

              {analysis.questions.map(
                (question, index) => (
                  <p key={index}>
                    {question}
                  </p>
                )
              )}
            </div>
          )}

          {analysis.experiment?.action && (
            <article className="fi77-experiment">
              <small>BACK TO YOUR REAL LIFE</small>

              <h3>
                {analysis.experiment.title}
              </h3>

              <p>
                {analysis.experiment.action}
              </p>

              <span>
                {analysis.experiment.duration}
              </span>

              <p>
                {analysis.experiment.reflection}
              </p>

              <small>
                An optional experiment,
                not a recommendation to change your life.
              </small>
            </article>
          )}

          <button
            type="button"
            className="fi77-dismiss"
            onClick={() => {
              setAnalysis(null);
              setAnalyzedFragments([]);
              setConsent(false);
            }}
          >
            Clear this reflection
          </button>

          <footer className="fi77-disclaimer">
            This is an AI-generated interpretation
            of your reactions to fictional lives.
            It is not a prediction, diagnosis
            or psychological assessment.
          </footer>

        </div>
      )}

    </section>
  );
}
