import { useState } from "react";
import "./PhoneUtilities.css";

const colors = [
  "#895760",
  "#a99371",
  "#738477",
  "#71818e",
  "#a68b97",
  "#b0a28d"
];

const weatherIcons = {
  sunny: "☀",
  "partly-cloudy": "⛅",
  cloudy: "☁",
  rain: "🌧",
  storm: "⛈",
  fog: "≋",
  snow: "❄",
  "clear-night": "☾"
};

const weatherLabels = {
  sunny: "Sunny",
  "partly-cloudy": "Partly cloudy",
  cloudy: "Cloudy",
  rain: "Rain",
  storm: "Thunderstorm",
  fog: "Fog",
  snow: "Snow",
  "clear-night": "Clear night"
};

function money(value, currency) {
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency,
      maximumFractionDigits: 2
    }).format(value);
  } catch {
    return `${value} ${currency}`;
  }
}

function Empty({ title }) {
  return (
    <div className="util-empty">
      <h3>{title}</h3>
      <p>Generate a new life to explore this app.</p>
    </div>
  );
}

export function WalletApp({
  archive,
  onReceipt
}) {
  const [selected, setSelected] = useState(null);

  const wallet = archive.wallet;

  if (!wallet) {
    return <Empty title="Wallet" />;
  }

  const currency = wallet.currency || "EUR";

  const format = value =>
    money(value, currency);

  const categories = wallet.categories || [];
  
  // WALLET_FIX_741

  const archiveDate = new Date(archive.date);

  const validDate = !Number.isNaN(
    archiveDate.getTime()
  );

  const spendingMonth = validDate
    ? archiveDate.toLocaleDateString("en-GB", {
        month: "long"
      })
    : "Period";

  const spendingPeriod = validDate
    ? archiveDate.toLocaleDateString("en-GB", {
        month: "long",
        year: "numeric"
      })
    : "Archive period";

  function transactionTime(value) {
    const raw = String(value || "").trim();

    if (!raw) return -Infinity;

    const year = validDate
      ? archiveDate.getFullYear()
      : null;

    const dateText =
      /\b\d{4}\b/.test(raw) || !year
        ? raw
        : `${raw} ${year}`;

    const timestamp = Date.parse(dateText);

    return Number.isNaN(timestamp)
      ? -Infinity
      : timestamp;
  }

  const transactions = [
    ...(wallet.transactions || [])
  ].sort((a, b) => {
    const first = transactionTime(a.date);
    const second = transactionTime(b.date);

    return first === second
      ? 0
      : second > first ? 1 : -1;
  });


  const total = categories.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  let offset = 0;

  const segments = categories.map(
    (item, index) => {
      const start = offset;

      offset += total
        ? item.amount / total * 100
        : 0;

      return `${colors[index % colors.length]} ${start}% ${offset}%`;
    }
  );

  const gradient = segments.length && total
    ? `conic-gradient(${segments.join(",")})`
    : "#d3c4b2";

  return (
    <div className="util-wallet">

      <div className="util-bank-card">

        <div className="util-bank-top">
          <span>UNLIVED BANK</span>
          <span>◉</span>
        </div>

        <div className="util-chip" />

        <small>Available balance</small>

        <strong className="util-balance">
          {format(wallet.balance)}
        </strong>

        <div className="util-card-bottom">
          <span>••••  4821</span>
          <span>FUTURE / 01</span>
        </div>

      </div>

      <div className="util-finances">

        <div>
          <small>Income</small>

          <strong className="util-positive">
            +{format(wallet.income)}
          </strong>
        </div>

        <div>
          <small>Expenses</small>

          <strong>
            −{format(wallet.expenses)}
          </strong>
        </div>

      </div>

      
      <div style={{
        marginTop: 16,
        marginBottom: 8,
        fontSize: 11,
        opacity: 0.65
      }}>
        {spendingPeriod} · Fictional financial activity
      </div>

      <h3>{spendingMonth} spending</h3>


      <div className="util-chart-card">

        <div
          className="util-donut"
          style={{ background: gradient }}
        >
          <div className="util-donut-hole">
            <small>Total spent</small>

            <strong>
              {format(wallet.expenses)}
            </strong>
          </div>
        </div>

        <div className="util-categories">

          {categories.map((item, index) => (
            <div
              className="util-category"
              key={index}
            >
              <span
                className="util-dot"
                style={{
                  background:
                    colors[index % colors.length]
                }}
              />

              <span>{item.name}</span>

              <strong>
                {format(item.amount)}
              </strong>
            </div>
          ))}

        </div>

      </div>

      
      <h3>Recent transactions</h3>

      <p style={{
        fontSize: 11,
        opacity: 0.65,
        marginBottom: 12
      }}>
        Selected transactions · Newest first
      </p>


      <div className="util-transactions">

        {transactions.map((item, index) => (
          <button
            key={item.id || index}
            className="util-transaction"
            onClick={() =>
              setSelected(
                selected === item
                  ? null
                  : item
              )
            }
          >

            <span className="util-transaction-icon">
              {item.amount >= 0 ? "↙" : "↗"}
            </span>

            <span className="util-transaction-name">
              <strong>{item.name}</strong>
              <small>{item.date}</small>
            </span>

            <strong
              className={
                item.amount > 0
                  ? "util-positive"
                  : ""
              }
            >
              {item.amount > 0 ? "+" : ""}
              {format(item.amount)}
            </strong>

          </button>
        ))}

      </div>

      {selected && (
        <div className="util-transaction-detail">

          <button
            className="util-close"
            onClick={() => setSelected(null)}
          >
            ×
          </button>

          <small>TRANSACTION DETAILS</small>

          <h3>{selected.name}</h3>

          <strong>
            {format(selected.amount)}
          </strong>

          <p>
            {selected.category} · {selected.date}
          </p>

          {selected.receiptId && onReceipt && (
            <button
              className="util-receipt-button"
              onClick={() =>
                onReceipt(selected.receiptId)
              }
            >
              View saved receipt ↗
            </button>
          )}

        </div>
      )}

      <p className="util-disclaimer">
        Fictional financial scenario.
      </p>

    </div>
  );
}

export function WeatherApp({ archive }) {
  const weather = archive.weather;

  if (!weather) {
    return <Empty title="Weather" />;
  }

  const condition =
    weather.condition || "cloudy";

  const icon = value =>
    weatherIcons[value] || "☁";

  return (
    <div
      className={`util-weather util-weather-${condition}`}
    >

      <div className="util-weather-main">

        <small>
          {archive.dayDate || archive.date}
        </small>

        <h2>{archive.location}</h2>

        <span className="util-weather-big-icon">
          {icon(condition)}
        </span>

        <strong className="util-temperature">
          {weather.temperature}°
        </strong>

        <span>
          {weatherLabels[condition]}
        </span>

        <p>
          H: {weather.high}°
          {"  ·  "}
          L: {weather.low}°
        </p>

      </div>

      <div className="util-weather-panel">

        <small>HOURLY WEATHER</small>

        <div className="util-hourly">

          {(weather.hourly || []).map(
            (hour, index) => (
              <div key={index}>

                <span>{hour.time}</span>

                <strong>
                  {icon(hour.condition)}
                </strong>

                <span>{hour.temperature}°</span>

              </div>
            )
          )}

        </div>

      </div>

      <div className="util-weather-grid">

        <div className="util-weather-panel">
          <small>◐ FEELS LIKE</small>
          <strong>{weather.feelsLike}°</strong>
        </div>

        <div className="util-weather-panel">
          <small>≋ WIND</small>
          <strong>{weather.wind} km/h</strong>
        </div>

        <div className="util-weather-panel">
          <small>☀ SUNRISE</small>
          <strong>{weather.sunrise}</strong>
        </div>

        <div className="util-weather-panel">
          <small>☾ SUNSET</small>
          <strong>{weather.sunset}</strong>
        </div>

        <div className="util-weather-panel">
          <small>◈ HUMIDITY</small>
          <strong>{weather.humidity}%</strong>
        </div>

        <div className="util-weather-panel">
          <small>⌖ LOCATION</small>

          <strong className="util-location">
            {archive.location}
          </strong>
        </div>

      </div>

      <p className="util-weather-disclaimer">
        Simulated weather · One possible future
      </p>

    </div>
  );
}