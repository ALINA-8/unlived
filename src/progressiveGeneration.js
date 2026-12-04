const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:3001";

function normalizeCloudPhotos(value) {
  if (Array.isArray(value)) {
    return value.map(normalizeCloudPhotos);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        normalizeCloudPhotos(item)
      ])
    );
  }

  if (typeof value === "string") {
    const match = value.match(
      /^(?:https?:\/\/localhost(?::\d+)?)?(\/photos\/[a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp))$/
    );

    if (match) {
      return API_URL.replace(/\/$/, "") + match[1];
    }
  }

  return value;
}

export async function generateProgressively(
  input,
  {
    onStart,
    onStatus,
    onLifeReady,
    onLifeUpdated,
    onLifeError,
    onPhotoError,
    onTextComplete,
    onComplete,
    signal
  } = {}
) {
  const response = await fetch(
    `${API_URL}/api/generate-progressive`,
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify(input),

      signal
    }
  );

  if (!response.ok) {
    const error = await response
      .json()
      .catch(() => ({}));

    throw new Error(
      error.error ||
      `Server error: ${response.status}`
    );
  }

  if (!response.body) {
    throw new Error(
      "Streaming is unavailable."
    );
  }

  const reader =
    response.body.getReader();

  const decoder = new TextDecoder();

  let buffer = "";

  let finalResult = null;

  function handleEvent(event) {
    event = normalizeCloudPhotos(event);
    switch (event.type) {

      case "start":
        onStart?.(event);
        break;

      case "status":
        onStatus?.(event);
        break;

      case "life_ready":
        onLifeReady?.(
          event.life,
          event
        );
        break;

      case "life_updated":
        onLifeUpdated?.(
          event.life,
          event
        );
        break;

      case "life_error":
        onLifeError?.(event);
        break;

      case "photo_error":
        onPhotoError?.(event);
        break;

      case "text_complete":
        onTextComplete?.(event);
        break;

      case "complete":
        finalResult = event;
        onComplete?.(event);
        break;

      case "error":
        throw new Error(
          event.message ||
          "Generation failed"
        );

      default:
        break;
    }
  }

  try {
    while (true) {
      const {
        done,
        value
      } = await reader.read();

      if (done) break;

      buffer += decoder.decode(
        value,
        { stream: true }
      );

      const lines = buffer.split("\n");

      buffer = lines.pop() || "";

      for (const line of lines) {
        if (!line.trim()) continue;

        handleEvent(
          JSON.parse(line)
        );
      }
    }

    buffer += decoder.decode();

    if (buffer.trim()) {
      handleEvent(
        JSON.parse(buffer)
      );
    }

    if (!finalResult) {
      throw new Error(
        "Generation connection ended unexpectedly."
      );
    }

    return finalResult;

  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}