
const STOP = new Set(`
  a an the and or of in on at to for from
  with by as is was were are be been
  my your our their his her its this that
  these those it me you i we they
  had have has some very just about
  after before during when while
  everyday ordinary daily life
  memory memories moment moments
  photo photograph picture image
  personal small new old little
  morning evening afternoon day
  kept keep used use
  kitchen home house room apartment
  table counter shelf
  bought purchase purchased
`.trim().split(/\s+/));

function tokens(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .match(/[a-z0-9]+/g)?.map(word => {
      if (word.length > 4 && word.endsWith("s")) {
        return word.slice(0, -1);
      }

      return word;
    }).filter(word =>
      word.length >= 3 && !STOP.has(word)
    ) || [];
}

function unique(values) {
  return [...new Set(values)];
}

function targetText(target) {
  const messages = Array.isArray(target.messages)
    ? target.messages.map(message =>
        message.text || message.content || ""
      ).join(" ")
    : "";

  return [
    target.title,
    target.name,
    target.caption,
    target.description,
    target.content,
    target.detail,
    target.imageQuery,
    target.imageSubject,
    messages
  ].filter(Boolean).join(" ");
}


export function meaningfulConnection(
  object,
  target,
  tab
) {
  if (!object || !target) {
    return false;
  }

  if (
    target.id === undefined ||
    target.id === null
  ) {
    return false;
  }

  // A photograph must actually be available.
  if (tab === "gallery") {
    const image = String(
      target.image || ""
    ).trim();

    if (!image) {
      return false;
    }

    if (
      image.includes("photo-unavailable") ||
      image.includes("placeholder")
    ) {
      return false;
    }
  }

  // Trust the generated narrative connection.
  // The package component still validates
  // the target collection and target ID.
  //
  // Related events do not need to repeat
  // the object's exact vocabulary.

  return true;
}

export function connectionLabel(link, archive) {
  const target = archive?.[link.tab]?.find(
    item => String(item.id) === String(link.id)
  );

  if (!target) return "Open related memory";

  const name =
    target.title ||
    target.name ||
    target.person ||
    "Related memory";

  const prefixes = {
    gallery: "Photo",
    messages: "Conversation",
    notes: "Note",
    calendar: "Event",
    places: "Place"
  };

  return `${prefixes[link.tab] || "Memory"}: ${name}`;
}
