import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import {
  concurrencyFor,
  fetchPhoto,
  isWebp,
  mapInPool,
  PHOTO_VARIANTS,
  photoFileName,
  sha256Hex
} from "./lib/photoBackup.mjs";
import { ROOT, wrangler } from "./lib/wrangler.mjs";

const DATABASE = "karmic-runes";
const IMAGES_QUERY =
  "SELECT id, large_bytes AS largeBytes, thumb_bytes AS thumbBytes, sha256 FROM images WHERE status != 'processing' ORDER BY id";

const location = process.argv.includes("--local") ? "--local" : "--remote";
const kvArgs = ["--binding", "PHOTOS", location];
const timestamp = new Date().toISOString().slice(0, 16).replace(/[T:]/g, "-");
const backupDir = join(ROOT, "backups", timestamp);

/** The reason a fetched variant is not what the database recorded, or `undefined` when it is. */
const findProblem = (image, variant, bytes) => {
  if (!isWebp(bytes)) return "not a WebP image (is the key missing from KV?)";

  const expectedBytes = image[`${variant}Bytes`];
  if (bytes.length !== expectedBytes) return `${bytes.length} bytes, expected ${expectedBytes}`;

  if (variant === "large" && sha256Hex(bytes) !== image.sha256) {
    return "SHA-256 differs from images.sha256";
  }
};

const backupImage = async (image) => {
  const entry = { id: image.id };
  const problems = [];

  for (const variant of PHOTO_VARIANTS) {
    const bytes = await fetchPhoto(image.id, variant, kvArgs);
    const problem = findProblem(image, variant, bytes);

    if (problem) {
      problems.push(`${image.id} ${variant}: ${problem}`);
      continue;
    }

    writeFileSync(join(backupDir, photoFileName(image.id, variant)), bytes);
    entry[variant] = { bytes: bytes.length, sha256: sha256Hex(bytes) };
  }

  return { entry, problems };
};

mkdirSync(backupDir, { recursive: true });

wrangler(["d1", "export", DATABASE, location, "--output", join(backupDir, "db.sql")], {
  stdio: "inherit"
});

const [{ results: images }] = JSON.parse(
  wrangler(["d1", "execute", DATABASE, location, "--json", "--command", IMAGES_QUERY]).toString()
);

console.log(`Copying ${images.length} photographs`);

const backedUp = await mapInPool(images, concurrencyFor(kvArgs), backupImage);
const problems = backedUp.flatMap((result) => result.problems);

if (problems.length > 0) {
  console.error(`Backup incomplete, no manifest written:\n${problems.join("\n")}`);
  process.exit(1);
}

writeFileSync(
  join(backupDir, "manifest.json"),
  JSON.stringify(
    { createdAt: new Date().toISOString(), images: backedUp.map((result) => result.entry) },
    null,
    2
  )
);

console.log(`Backup written to ${backupDir}`);
