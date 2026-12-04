import "./Maps75.css";
import { useMemo, useState } from "react";
import "./FictionalMap.css";

function hash(text) {
  let value = 2166136261;

  for (let i = 0; i < text.length; i++) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 16777619);
  }

  return value >>> 0;
}

function randomGenerator(seed) {
  let state = seed;

  return () => {
    state = (
      Math.imul(state, 1664525) + 1013904223
    ) >>> 0;

    return state / 4294967296;
  };
}

function getType(place) {
  const text = (
    `${place.name} ${place.detail}`
  ).toLowerCase();

  if (/caf[eé]|coffee|bakery|restaurant/.test(text)) {
    return "coffee";
  }

  if (/home|apartment|flat|house|studio apartment/.test(text)) {
    return "home";
  }

  if (/park|garden|forest|beach|river|nature/.test(text)) {
    return "nature";
  }

  if (/office|work|company|studio|university/.test(text)) {
    return "work";
  }

  if (/book|library|reading/.test(text)) {
    return "book";
  }

  if (/station|train|metro|bus/.test(text)) {
    return "transport";
  }

  return "memory";
}

function PlaceIcon({ type }) {
  const paths = {
    home: "M2 10L12 2L22 10M5 9V22H19V9M10 22V14H14V22",

    coffee:
      "M3 7H17V14Q17 19 10 19Q3 19 3 14ZM17 8H20Q24 12 17 14M2 22H21M7 1V4M13 1V4",

    nature:
      "M12 2L4 13H8L2 19H22L16 13H20ZM12 19V23",

    work:
      "M3 22V4H14V22M14 10H21V22M1 22H23M6 8H10M6 12H10M6 16H10",

    book:
      "M12 5Q7 1 2 4V20Q7 17 12 21Q17 17 22 20V4Q17 1 12 5ZM12 5V21",

    transport:
      "M5 3H19V18H5ZM5 11H19M8 18L5 23M16 18L19 23",

    memory:
      "M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z"
  };

  return (
    <svg viewBox="0 0 24 24">
      <path
        d={paths[type] || paths.memory}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function hasPhoto(place) {
  return (
    typeof place?.image === "string" &&
    place.image.length > 0 &&
    !place.image.includes("photo-unavailable")
  );
}

export default function FictionalMap({
  places = [],
  location = "Somewhere",
  onOpen
}) {
  // MAPS_REDESIGN_75
  const [selected, setSelected] = useState(0);
  const [search, setSearch] = useState("");

  const matchesSearch = place =>
    String(place.name || "")
      .toLowerCase()
      .includes(search.trim().toLowerCase());

  const [zoom, setZoom] = useState(1);
  const [failed, setFailed] = useState([]);

  const map = useMemo(() => {
    const seed = hash(
      location + places.map(p => p.name).join("")
    );

    const random = randomGenerator(seed);

    const buildings = [];
    const trees = [];

    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 6; col++) {
        if (random() < .24) continue;

        buildings.push({
          x: 10 + col * 46 + random() * 9,
          y: 15 + row * 50 + random() * 9,
          width: 20 + random() * 14,
          height: 20 + random() * 15,
          rotation: random() * 16 - 8,
          color: [
            "#caab91",
            "#d8c4a6",
            "#bfae9b",
            "#d9b59c",
            "#c8bdac"
          ][Math.floor(random() * 5)]
        });
      }
    }

    for (let i = 0; i < 26; i++) {
      trees.push({
        x: 14 + random() * 272,
        y: 14 + random() * 340,
        size: 3 + random() * 4
      });
    }

    const anchors = [
      [65, 85],
      [220, 110],
      [120, 205],
      [235, 270],
      [60, 310],
      [145, 42]
    ];

    const pins = places.slice(0, 6).map((place, i) => ({
      place,
      x: anchors[i][0] + random() * 24 - 12,
      y: anchors[i][1] + random() * 26 - 13,
      type: getType(place)
    }));

    return {
      buildings,
      trees,
      pins,
      curve: random() * 35 - 17,
      park: random() > .5,
      waterfront: /lisbon|copenhagen|venice|amsterdam|coast|porto|stockholm|tavira/i.test(location)
    };
  }, [location, places]);

  const active =
    map.pins[selected] || map.pins[0];

  return (
    <section className="ufm">

      <div className="ufm-heading">
        <div>
          <small>SAVED PLACES</small>
          <h3>{location}</h3>
        </div>

        <span className="ufm-count">
          {places.length} places
        </span>
      </div>

      
      <div className="maps75-search">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        >
          <circle cx="10" cy="10" r="6" />
          <path d="m15 15 6 6" />
        </svg>

        <input
          value={search}
          placeholder="Search saved places"
          aria-label="Search saved places"
          onChange={event => {
            const value = event.target.value;
            setSearch(value);

            const index = places.slice(0, 6)
              .findIndex(place =>
                String(place.name || "")
                  .toLowerCase()
                  .includes(value.trim().toLowerCase())
              );

            if (index >= 0) setSelected(index);
          }}
        />

        {search && (
          <button
            onClick={() => setSearch("")}
            aria-label="Clear search"
          >
            ×
          </button>
        )}
      </div>

      <div className="ufm-viewport">


        <div
          className="ufm-canvas"
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: active
              ? `${active.x / 3}% ${active.y / 3.6}%`
              : "center"
          }}
        >

          <svg
            viewBox="0 0 300 360"
            className="ufm-drawing"
          >
            <defs>
              <pattern
                id="ufm-paper"
                width="6"
                height="6"
                patternUnits="userSpaceOnUse"
              >
                <circle
                  cx="1"
                  cy="1"
                  r=".5"
                  fill="#9e897128"
                />
              </pattern>
            </defs>

            <rect
              width="300"
              height="360"
              fill="#e5dbc5"
            />

            <rect
              width="300"
              height="360"
              fill="url(#ufm-paper)"
            />

            <path
              d={
                map.park
                  ? "M180 210L275 222L285 323L205 335L168 265Z"
                  : "M12 28L100 18L115 105L38 135L8 85Z"
              }
              fill="#b3bf9e"
              stroke="#9da88b"
              strokeWidth="1"
            />

            {map.buildings.map((b, i) => (
              <g
                key={i}
                transform={
                  `translate(${b.x} ${b.y}) rotate(${b.rotation})`
                }
              >
                <rect
                  x="2"
                  y="3"
                  width={b.width}
                  height={b.height}
                  rx="1"
                  fill="#8e7f6530"
                />

                <rect
                  width={b.width}
                  height={b.height}
                  rx="1"
                  fill={b.color}
                  stroke="#a89883"
                  strokeWidth=".6"
                />

                <path
                  d={
                    `M0 0 L${b.width / 2} ${b.height / 2}
                    L${b.width} 0`
                  }
                  fill="#eee4cc55"
                  stroke="#aa927d"
                  strokeWidth=".5"
                />

                <path
                  d={
                    `M0 ${b.height}
                    L${b.width / 2} ${b.height / 2}
                    L${b.width} ${b.height}`
                  }
                  fill="#987d6820"
                  stroke="#aa927d"
                  strokeWidth=".5"
                />
              </g>
            ))}

            {map.trees.map((tree, i) => (
              <g key={i}>
                <circle
                  cx={tree.x + 2}
                  cy={tree.y + 3}
                  r={tree.size}
                  fill="#77856a35"
                />

                <circle
                  cx={tree.x}
                  cy={tree.y}
                  r={tree.size}
                  fill={i % 2 ? "#97a787" : "#a7b396"}
                  stroke="#859679"
                  strokeWidth=".6"
                />
              </g>
            ))}

            <g
              fill="none"
              stroke="#af9f882f"
              strokeWidth="13"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M-10 65Q90 20 310 88" />
              <path d="M-10 158Q130 120 310 171" />
              <path d="M-10 264Q130 200 310 281" />
              <path d="M90 -10Q45 160 85 370" />
              <path d="M205 -10Q165 180 215 370" />
            </g>

            <g
              fill="none"
              stroke="#faf3df"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M-10 65Q90 20 310 88" />
              <path d="M-10 158Q130 120 310 171" />
              <path d="M-10 264Q130 200 310 281" />
              <path d="M90 -10Q45 160 85 370" />
              <path d="M205 -10Q165 180 215 370" />

              <path
                d={
                  `M-10 320Q120 ${260 + map.curve} 310 340`
                }
                strokeWidth="6"
              />

              <path
                d="M140 -10Q100 170 145 370"
                strokeWidth="5"
              />
            </g>

            {map.waterfront && (
              <>
                <path
                  d="M290 -15Q247 90 284 165T310 375"
                  stroke="#a7bcb8"
                  strokeWidth="42"
                  fill="none"
                />

                <path
                  d="M275 -15Q232 90 269 165T295 375"
                  stroke="#f4e8cf"
                  strokeWidth="5"
                  fill="none"
                />
              </>
            )}

            <polyline
              points={
                map.pins
                  .map(p => `${p.x},${p.y}`)
                  .join(" ")
              }
              fill="none"
              stroke="#9a6269"
              strokeWidth="2"
              strokeDasharray="4 6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <g transform="translate(22 325)">
              <circle
                r="17"
                fill="#f4ead5"
                stroke="#aa9982"
                strokeWidth=".7"
              />

              <path
                d="M0 -11L4 5L0 2L-4 5Z"
                fill="#95616a"
              />

              <text
                y="-22"
                textAnchor="middle"
                fontSize="7"
                fill="#80715f"
              >
                N
              </text>
            </g>

          </svg>

          {map.pins.map((pin, i) =>
            !matchesSearch(pin.place) ? null : (
            <button
              key={pin.place.id || i}
              className={
                `ufm-pin ${selected === i ? "ufm-selected" : ""}`
              }
              style={{
                left: `${pin.x / 3}%`,
                top: `${pin.y / 3.6}%`
              }}
              onClick={() => setSelected(i)}
              aria-label={pin.place.name}
              aria-pressed={selected === i}
            >
              <PlaceIcon type={pin.type} />

              {selected === i && (
                <span className="ufm-pin-label">
                  {pin.place.name}
                </span>
              )}
            </button>
          ))}

        </div>

        <div className="ufm-zoom">
          <button
            onClick={() =>
              setZoom(z => Math.min(1.7, z + .2))
            }
            aria-label="Zoom in"
          >
            +
          </button>

          <button
            onClick={() =>
              setZoom(z => Math.max(1, z - .2))
            }
            aria-label="Zoom out"
          >
            −
          </button>
        </div>

        <div className="ufm-map-label">
          ILLUSTRATIVE MAP
        </div>

      </div>

      {active && (
        <div className="ufm-preview">

          {hasPhoto(active.place) &&
            !failed.includes(active.place.image) && (
              <img
                src={active.place.image}
                alt={active.place.name}
                onError={() =>
                  setFailed(previous => [
                    ...previous,
                    active.place.image
                  ])
                }
              />
            )}

          <div className="ufm-preview-text">
            <small>SELECTED PLACE</small>

            <h4>{active.place.name}</h4>

            <button
              onClick={() => onOpen?.(active.place)}
            >
              Open place ↗
            </button>
          </div>

        </div>
      )}

      <div className="ufm-place-list">

        {map.pins.map((pin, i) =>
            !matchesSearch(pin.place) ? null : (
          <button
            key={pin.place.id || i}
            className={
              selected === i ? "ufm-list-active" : ""
            }
            onClick={() => setSelected(i)}
          >
            <span className="ufm-list-icon">
              <PlaceIcon type={pin.type} />
            </span>

            <span className="ufm-list-name">
              {pin.place.name}
            </span>

            <span>›</span>
          </button>
        ))}

      </div>

      <p className="ufm-disclaimer">
        An imagined neighbourhood, shaped by your
        memories. Not for navigation.
      </p>

    </section>
  );
}