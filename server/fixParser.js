const fs = require("fs");
const path = require("path");

const file = path.join(__dirname, "lifeEngine.js");
const backup = file + ".backup";

let code = fs.readFileSync(file, "utf8");

if (code.includes("function parseSingleLife(")) {
  console.log("Parser already updated.");
  process.exit(0);
}

const changes = [
  [
    /time\s*=\s*getArchiveTime\(\)\s*\)\s*\{/,
    "time = getArchiveTime(),\n  expectedCount = 3\n) {"
  ],
  [
    /data\.lives\.length\s*!==\s*3/,
    "data.lives.length !== expectedCount"
  ],
  [
    'throw Error("Expected three lives");',
    'throw Error(`Expected ${expectedCount} possible lives`);'
  ],
  [
    /module\.exports\s*=\s*\{\s*buildPrompt,\s*parseLives\s*\};/,
    `
function parseSingleLife(text, time, id = "A") {
  const clean = text
    .trim()
    .replace(/^\`\`\`(?:json)?\\s*/i, "")
    .replace(/\\s*\`\`\`$/, "");

  const data = JSON.parse(clean);

  const life = Array.isArray(data.lives)
    ? data.lives[0]
    : data.life || data;

  if (!life || !life.archive) {
    throw new Error("Missing single life archive");
  }

  const [parsed] = parseLives(
    JSON.stringify({ lives: [life] }),
    time,
    1
  );

  return {
    ...parsed,
    id,
    tag: "POSSIBILITY 0" +
      (["A", "B", "C"].indexOf(id) + 1)
  };
}

module.exports = {
  buildPrompt,
  parseLives,
  parseSingleLife
};
`
  ]
];

for (const [pattern, replacement] of changes) {
  const updated = code.replace(pattern, replacement);

  if (updated === code) {
    throw new Error(
      "Could not apply patch: " + pattern
    );
  }

  code = updated;
}

if (!fs.existsSync(backup)) {
  fs.copyFileSync(file, backup);
}

fs.writeFileSync(file, code);

console.log("lifeEngine.js successfully updated.");
console.log("Original saved as lifeEngine.js.backup");