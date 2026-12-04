import { useState, useEffect } from "react";
import PhotoCredit from "./PhotoCredit";
import "./ScenarioCard.css";

function getPhotos(scenario) {
  const candidates = [
    scenario,
    ...(scenario.archive?.gallery || []),
    ...(scenario.archive?.places || [])
  ];

  const seen = new Set();

  return candidates.filter(item => {
    const url = item?.image;

    if (
      !url ||
      url.includes("photo-unavailable") ||
      seen.has(url)
    ) {
      return false;
    }

    seen.add(url);
    return true;
  });
}

export default function ScenarioCard({
  scenario,
  isSelected,
  onSelect
}) {
  const [imageIndex, setImageIndex] = useState(0);

  const photos = getPhotos(scenario);
  const photo = photos[imageIndex];

  useEffect(() => {
    setImageIndex(0);
  }, [scenario.id, scenario.image]);

  const number =
    ["A", "B", "C"].indexOf(scenario.id) + 1;

  const description =
    scenario.description || "";

  return (
    <article
      className={
        "unlived-card" +
        (isSelected ? " is-selected" : "")
      }
    >
      <div className="unlived-card-image">

        {photo ? (
          <img
            src={photo.image}
            alt={scenario.title}
            onError={() =>
              setImageIndex(index => index + 1)
            }
          />
        ) : (
          <div className="unlived-card-fallback">
            <span>U.</span>
          </div>
        )}

        <div className="unlived-card-shade" />

        <span className="unlived-card-number">
          POSSIBILITY 0{number}
        </span>

        <span className="unlived-card-letter">
          {scenario.id}
        </span>

      </div>

      {photo?.imageSource && (
        <div className="unlived-card-credit">
          <PhotoCredit item={photo} compact />
        </div>
      )}

      <div className="unlived-card-content">

        <h3>{scenario.title}</h3>

        <p>{description}</p>

        <button
          type="button"
          className="unlived-card-open"
          onClick={() => onSelect(scenario)}
        >
          <span>
            {isSelected
              ? "CURRENT ARCHIVE"
              : "OPEN ARCHIVE"}
          </span>

          <span aria-hidden="true">↗</span>
        </button>

      </div>
    </article>
  );
}