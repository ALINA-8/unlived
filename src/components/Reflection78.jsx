import LifeReflection from "./LifeReflection";
import ReturnToYourself from "./ReturnToYourself";
import { useFragments } from "./Fragments";

export default function Reflection78(props) {
  const lives = Array.isArray(props.lives)
    ? props.lives
    : [];

  const { fragments = [] } = useFragments();

  const relevant = fragments.filter(fragment =>
    lives.some(life =>
      fragment.scenarioId === life.id &&
      fragment.scenarioTitle === life.title &&
      fragment.location === life.archive?.location
    )
  );

  const emotions = new Map();

  relevant.forEach(fragment => {
    const tags = Array.isArray(fragment.emotions)
      ? fragment.emotions
      : [];

    [...new Set(tags)].forEach(emotion => {
      emotions.set(
        emotion,
        (emotions.get(emotion) || 0) + 1
      );
    });
  });

  const commonEmotions = [...emotions.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <div className="reflection78 reflection81">

      <header className="reflection81-heading">
        <small>RETURN TO THE PRESENT</small>

        <h2>
          What will you
          <em> bring back?</em>
        </h2>

        <p>
          These lives are possibilities.
          Your reactions belong to you.
        </p>
      </header>

      <section className="reflection81-memories">

        <small>01 / REMEMBER</small>

        <h3>Moments that stayed.</h3>

        <p>
          {relevant.length
            ? `${relevant.length} saved moments from these possibilities.`
            : "Save the moments that matter while exploring your archives."}
        </p>

        {relevant.length > 0 && (
          <div className="reflection81-memory-grid">

            {relevant.slice(-4).reverse().map(fragment => (
              <article key={fragment.key}>

                <small>
                  {fragment.scenarioTitle}
                </small>

                <h4>{fragment.title}</h4>

                {fragment.reactionNote && (
                  <p>{fragment.reactionNote}</p>
                )}

                {Array.isArray(fragment.emotions) && (
                  <div className="reflection81-emotions">
                    {fragment.emotions.map(emotion => (
                      <span key={emotion}>{emotion}</span>
                    ))}
                  </div>
                )}

              </article>
            ))}

          </div>
        )}

        {commonEmotions.length > 0 && (
          <div className="reflection81-feelings">

            <small>FEELINGS YOU SELECTED</small>

            <div className="reflection81-emotions">
              {commonEmotions.map(([emotion, count]) => (
                <span key={emotion}>
                  {emotion} · {count}
                </span>
              ))}
            </div>

          </div>
        )}

        <button
          className="reflection81-link"
          onClick={props.onOpenFragments}
        >
          Open your fragments ↗
        </button>

      </section>

      <details className="reflection78-comparison">

        <summary>
          <div>
            <small>02 / COMPARE</small>

            <h3>What matters to you?</h3>

            <p>
              Consider your priorities and personal ratings.
            </p>
          </div>

          <span className="reflection78-arrow">+</span>
        </summary>

        <LifeReflection {...props} />

      </details>

      <div className="reflection81-chapter-label">
        03 / BRING SOMETHING BACK
      </div>

      <ReturnToYourself
        key={JSON.stringify(
          lives.map(life => [
            life.id,
            life.title,
            life.archive?.date,
            life.archive?.location,
            life.description
          ])
        )}
        lives={lives}
      />

    </div>
  );
}
