require("dotenv").config();

const MODELS = [
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b"
];

const cooldowns = new Map();

let queue = Promise.resolve();

async function wait(ms, signal) {
  const end = Date.now() + ms;

  while (Date.now() < end) {
    signal?.throwIfAborted();

    await new Promise(resolve =>
      setTimeout(
        resolve,
        Math.min(1000, end - Date.now())
      )
    );
  }
}

async function executeGroq(
  model,
  prompt,
  signal,
  maxTokens = 16384
) {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("Missing GROQ_API_KEY");
  }

  const estimatedInput = Math.ceil(
    Buffer.byteLength(prompt, "utf8") / 3.5
  );

  const outputBudget = Math.min(
    maxTokens,
    5500,
    7600 - estimatedInput
  );

  if (outputBudget < 1000) {
    throw new Error(
      "Prompt too large for Groq free quota"
    );
  }

  console.log(
    "[Groq 10.9.3]",
    model,
    "Estimated input:", estimatedInput,
    "Output budget:", outputBudget
  );

  for (let attempt = 0; attempt < 3; attempt++) {
    signal?.throwIfAborted();

    const delay =
      (cooldowns.get(model) || 0) - Date.now();

    if (delay > 0) {
      console.log(
        "[Groq] Waiting for quota:",
        Math.ceil(delay / 1000),
        "seconds"
      );

      await wait(delay, signal);
    }

    const timeout = AbortSignal.timeout(60000);

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization:
            "Bearer " + process.env.GROQ_API_KEY,
          "Content-Type": "application/json"
        },
        signal: signal
          ? AbortSignal.any([signal, timeout])
          : timeout,
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "system",
              content:
                "Return a complete valid JSON object. " +
                "Preserve every required field and item count. " +
                "Use concise natural language. " +
                "Do not include markdown or commentary."
            },
            {
              role: "user",
              content: prompt
            }
          ],
          temperature: 0.6,
          reasoning_effort: "low",
          max_completion_tokens: outputBudget,
          response_format: {
            type: "json_object"
          }
        })
      }
    );

    const data = await response.json();

    if (response.status === 429) {
      const message = data.error?.message || "";

      const match = message.match(
        /try again in\s+([\d.]+)\s*s/i
      );

      const seconds =
        Number(response.headers.get("retry-after")) ||
        (match ? Number(match[1]) : 60);

      if (seconds > 90) {
        throw new Error(
          "Groq quota unavailable: " + message
        );
      }

      cooldowns.set(
        model,
        Date.now() + (seconds + 2) * 1000
      );

      continue;
    }

    if (!response.ok) {
      throw new Error(
        "Groq HTTP " +
        response.status +
        ": " +
        JSON.stringify(data.error || data)
      );
    }

    const choice = data.choices?.[0];

    if (!choice?.message?.content) {
      throw new Error("Empty Groq response");
    }

    if (choice.finish_reason === "length") {
      throw new Error(
        "Groq response exceeded output budget"
      );
    }

    console.log(
      "[Groq] Response received",
      model,
      data.usage || ""
    );

    return {
      text: choice.message.content
    };
  }

  throw new Error("Groq retry limit reached");
}

function generateGroq(
  model,
  prompt,
  signal,
  maxTokens = 16384
) {
  const task = queue.then(() =>
    executeGroq(
      model,
      prompt,
      signal,
      maxTokens
    )
  );

  queue = task.catch(() => {});

  return task;
}

async function generateGroqFallback(
  prompt,
  signal,
  maxTokens = 8192
) {
  let lastError;

  for (const model of MODELS) {
    try {
      return await generateGroq(
        model,
        prompt,
        signal,
        maxTokens
      );
    } catch (error) {
      if (signal?.aborted) throw error;

      lastError = error;

      console.warn(
        "[Groq] Failed:",
        model,
        error.message
      );
    }
  }

  throw lastError ||
    new Error("Groq unavailable");
}

module.exports = {
  MODELS,
  generateGroq,
  generateGroqFallback
};
