
import { useState } from "react";
import "./LifeContinuation.css";

function LifeContinuation({ archive, onGenerate }) {
  const [reflection, setReflection] = useState("");
  const [generated, setGenerated] = useState(false);

  if (!archive) return null;

  function handleGenerate() {
    onGenerate(reflection);
    setGenerated(true);
    setReflection("");
  }

  return (
    <section className="continuation-section">

      <div className="continuation-hero">
        <span className="continuation-eyebrow">
          UNLIVED / THE NEXT CHAPTER
        </span>

        <h2>Life goes on.</h2>

        <p>
          Your alternative life is still unfolding.
          New days, unexpected encounters and moments
          that haven't happened yet.
        </p>

        <div className="continuation-location">
          <span>{archive.location}</span>
          <span>OCTOBER 2027</span>
        </div>
      </div>

      <div className="continuation-preview">

        <img
          src="https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1400&q=85"
          alt="A quiet evening in a possible future"
        />

        <div className="preview-overlay">
          <span>CHAPTER 02</span>
          <h3>October, 2027</h3>
          <p>A new chapter is waiting to unfold.</p>
        </div>

      </div>

      <div className="continuation-reflection">

        <div className="reflection-heading">
          <span>BEFORE THE NEXT CHAPTER</span>
          <h3>What are you curious about?</h3>
          <p>
            Imagine that you really lived this life.
            What would you want to experience next?
          </p>
        </div>

        <textarea
          value={reflection}
          onChange={(e) => setReflection(e.target.value)}
          placeholder="I would like to explore... Maybe I would..."
          rows={5}
        />

        <div className="reflection-footer">
          <span>
            YOUR THOUGHTS WILL SHAPE WHAT COMES NEXT.
          </span>

          <button
            onClick={handleGenerate}
            disabled={!reflection.trim()}
          >
            GENERATE NEXT CHAPTER ↗
          </button>
        </div>

        {generated && (
          <div className="continuation-success">
            <span>CHAPTER CREATED</span>
            <p>
              New moments have been added to your archive.
              Explore Gallery, Messages, Notes and Timeline.
            </p>
            <button onClick={() => setGenerated(false)}>
              CONTINUE EXPLORING
            </button>
          </div>
        )}

      </div>

      <div className="continuation-footer">
        <span>ONE LIFE AMONG MANY POSSIBILITIES</span>
        <span>UNLIVED / 002</span>
      </div>

    </section>
  );
}

export default LifeContinuation;
