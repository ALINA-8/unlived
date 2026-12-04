
import { useState } from "react";
import PhotoCredit from "./PhotoCredit";
import "./PhoneGallery.css";

export default function PhoneGallery({
  photos = [],
  date,
  onOpen,
  onError
}) {
  const [showCredits, setShowCredits] = useState(false);

  const available = photos.filter(photo =>
    typeof photo.image === "string" &&
    photo.image.trim() &&
    !photo.image.includes("photo-unavailable")
  );

  return (
    <div className="pg52">

      <header className="pg52-header">
        <h2>Library</h2>

        <div className="pg52-meta">
          <span>{date}</span>
          <span>{available.length} photos</span>
        </div>
      </header>

      {available.length === 0 ? (
        <div className="pg52-empty">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <rect
              x="3"
              y="3"
              width="18"
              height="18"
              rx="3"
            />

            <circle cx="8" cy="8" r="2" />

            <path d="m3 17 6-6 4 4 3-3 5 5" />
          </svg>

          <strong>No photographs yet</strong>

          <p>
            Other memories are still available
            in your archive.
          </p>

        </div>
      ) : (
        <div className="pg52-grid">

          {available.map((photo, index) => (
            <button
              type="button"
              className="pg52-photo"
              key={photo.id ?? index}
              aria-label={
                photo.title || `Photograph ${index + 1}`
              }
              onClick={() => onOpen?.(photo)}
            >
              <img
                src={photo.image}
                alt={photo.title || "Archive photograph"}
                loading="lazy"
                decoding="async"
                onError={() => onError?.(photo)}
              />
            </button>
          ))}

        </div>
      )}

      {available.some(photo => photo.imageSource) && (
        <div className="pg52-credits">

          <button
            type="button"
            className="pg52-credits-toggle"
            aria-expanded={showCredits}
            onClick={() =>
              setShowCredits(value => !value)
            }
          >
            Photography credits
            <span>{showCredits ? "−" : "+"}</span>
          </button>

          {showCredits && (
            <div className="pg52-credits-list">

              {available
                .filter(photo => photo.imageSource)
                .map((photo, index) => (
                  <div
                    className="pg52-credit-row"
                    key={photo.id ?? index}
                  >
                    <img
                      src={photo.image}
                      alt=""
                      loading="lazy"
                    />

                    <div>
                      <strong>{photo.title}</strong>

                      <PhotoCredit
                        item={photo}
                        compact
                      />
                    </div>
                  </div>
                ))}

            </div>
          )}

        </div>
      )}

      {available.length > 0 && (
        <p className="pg52-caption">
          A collection of moments from
          one possible life.
        </p>
      )}

    </div>
  );
}
