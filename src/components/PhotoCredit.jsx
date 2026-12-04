
import "./PhotoCredit.css";

function safeUrl(value) {
  if (!value || typeof value !== "string") {
    return null;
  }

  try {
    const url = new URL(value);

    return ["https:", "http:"].includes(url.protocol)
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function CreditLink({ href, children }) {
  const url = safeUrl(href);

  if (!url) {
    return <span>{children}</span>;
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={event => event.stopPropagation()}
    >
      {children}
    </a>
  );
}

export default function PhotoCredit({
  item,
  compact = false
}) {
  const raw = item?.imageSource;

  if (!raw) return null;

  const source = typeof raw === "string"
    ? { provider: raw }
    : raw;

  const provider =
    source.provider || source.source;

  const author = source.author;
  const license = source.license;

  if (!provider && !author && !license) {
    return null;
  }

  return (
    <div
      className={
        "photo-credit" + (compact ? " compact" : "")
      }
    >

      <span className="photo-credit-main">

        <span className="photo-credit-prefix">
          Photo:{" "}
        </span>

        {author && (
          <CreditLink href={source.authorUrl}>
            {author}
          </CreditLink>
        )}

        {author && provider && (
          <span className="photo-credit-separator">
            {" / "}
          </span>
        )}

        {provider && (
          <CreditLink href={source.sourceUrl}>
            {provider}
          </CreditLink>
        )}

        {source.originalProvider &&
          source.originalProvider !== provider && (
            <span>
              {" · "}{source.originalProvider}
            </span>
          )}

      </span>

      {license && (
        <span className="photo-credit-license">

          <CreditLink href={source.licenseUrl}>
            {license}
          </CreditLink>

        </span>
      )}

    </div>
  );
}
