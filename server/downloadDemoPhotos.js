const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = path.resolve(__dirname, "..");

const DEMO_FILE = path.join(
  ROOT,
  "src",
  "data",
  "hackathonDemo.js"
);

const PHOTO_DIR = path.join(
  ROOT,
  "public",
  "demo-photos"
);

const BACKUP_FILE =
  DEMO_FILE + ".backup";

const MAX_SIZE = 15 * 1024 * 1024;

function getExtension(contentType) {
  if (contentType.includes("image/jpeg")) {
    return ".jpg";
  }

  if (contentType.includes("image/png")) {
    return ".png";
  }

  if (contentType.includes("image/webp")) {
    return ".webp";
  }

  if (contentType.includes("image/avif")) {
    return ".avif";
  }

  return null;
}

async function downloadPhoto(url) {
  const hash = crypto
    .createHash("sha256")
    .update(url)
    .digest("hex")
    .slice(0, 16);

  const response = await fetch(url, {
    signal: AbortSignal.timeout(30000),

    headers: {
      "User-Agent": "UNLIVED-Demo/1.0"
    }
  });

  if (!response.ok) {
    throw new Error(
      `HTTP ${response.status}`
    );
  }

  const contentType =
    response.headers.get("content-type") || "";

  const extension =
    getExtension(contentType);

  if (!extension) {
    throw new Error(
      "Unsupported image format"
    );
  }

  const declaredSize = Number(
    response.headers.get("content-length")
  );

  if (declaredSize > MAX_SIZE) {
    throw new Error("Image too large");
  }

  const filename = hash + extension;

  const destination = path.join(
    PHOTO_DIR,
    filename
  );

  const buffer = Buffer.from(
    await response.arrayBuffer()
  );

  if (
    buffer.length === 0 ||
    buffer.length > MAX_SIZE
  ) {
    throw new Error("Invalid image size");
  }

  await fs.writeFile(
    destination,
    buffer
  );

  return `/demo-photos/${filename}`;
}

async function main() {
  console.log(
    "\nUNLIVED — LOCAL DEMO PHOTOS\n"
  );

  await fs.mkdir(
    PHOTO_DIR,
    { recursive: true }
  );

  const source = await fs.readFile(
    DEMO_FILE,
    "utf8"
  );

  const urls = [
    ...new Set(
      source.match(
        /https:\/\/images\.unsplash\.com\/[^"'`\s]+/g
      ) || []
    )
  ];

  if (!urls.length) {
    console.log(
      "No external Unsplash photos found."
    );

    return;
  }

  try {
    await fs.copyFile(
      DEMO_FILE,
      BACKUP_FILE,
      require("node:fs").constants.COPYFILE_EXCL
    );

    console.log("Backup created.");

  } catch (error) {
    if (error.code !== "EEXIST") {
      throw error;
    }
  }

  console.log(
    `Found ${urls.length} unique photos.\n`
  );

  let updatedSource = source;

  let downloaded = 0;
  let failed = 0;

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];

    try {
      console.log(
        `[${i + 1}/${urls.length}] Downloading...`
      );

      const localPath =
        await downloadPhoto(url);

      updatedSource = updatedSource
        .split(url)
        .join(localPath);

      downloaded++;

      console.log(
        "Saved:",
        localPath
      );

    } catch (error) {
      failed++;

      console.warn(
        "Skipped:",
        error.message
      );
    }
  }

  await fs.writeFile(
    DEMO_FILE,
    updatedSource,
    "utf8"
  );

  console.log("\n----------------------");

  console.log(
    "Downloaded:",
    downloaded
  );

  console.log(
    "Failed:",
    failed
  );

  console.log(
    "Original file backup:",
    BACKUP_FILE
  );

  console.log(
    "Local photos:",
    PHOTO_DIR
  );

  console.log("----------------------\n");

  if (failed === 0) {
    console.log(
      "All detected demo photos are now local."
    );
  } else {
    console.log(
      "Some photos still require internet."
    );
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});