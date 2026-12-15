import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import {
  concurrencyFor,
  fetchPhoto,
  mapInPool,
  PHOTO_VARIANTS,
  photoFileName,
  photoKey,
  sha256Hex
} from "./lib/photoBackup.mjs";
import { wrangler } from "./lib/wrangler.mjs";

const USAGE =
  "Usage: node scripts/restorePhotos.mjs <backup folder> (--namespace-id <id> | --local)";
const IMAGES_PER_BULK_PUT = 50;

const [backupArg] = process.argv.slice(2);
const namespaceIdFlag = process.argv.indexOf("--namespace-id");
const namespaceId = namespaceIdFlag === -1 ? undefined : process.argv[namespaceIdFlag + 1];
const isLocal = process.argv.includes("--local");

if (!backupArg || backupArg.startsWith("--") || (!namespaceId && !isLocal)) {
  console.error(USAGE);
  process.exit(1);
}

const kvArgs = namespaceId
  ? ["--namespace-id", namespaceId, "--remote"]
  : ["--binding", "PHOTOS", "--local"];
const backupDir = resolve(backupArg);
const { images } = JSON.parse(readFileSync(join(backupDir, "manifest.json"), "utf8"));

const listPhotos = (image) =>
  PHOTO_VARIANTS.map((variant) => ({
    key: photoKey(image.id, variant),
    id: image.id,
    variant,
    expected: image[variant],
    path: join(backupDir, photoFileName(image.id, variant))
  }));

const toBulkEntry = (photo) => ({
  key: photo.key,
  value: readFileSync(photo.path).toString("base64"),
  base64: true
});

const putBatch = (batch, workDir) => {
  const bulkFile = join(workDir, "photos.json");

  writeFileSync(bulkFile, JSON.stringify(batch.flatMap(listPhotos).map(toBulkEntry)));
  wrangler(["kv", "bulk", "put", bulkFile, ...kvArgs], { stdio: "inherit" });
};

const photos = images.flatMap(listPhotos);

for (const photo of photos) {
  if (sha256Hex(readFileSync(photo.path)) !== photo.expected.sha256) {
    throw new Error(`${photo.path} does not match its manifest hash`);
  }
}

const workDir = mkdtempSync(join(tmpdir(), "karmic-runes-restore-"));

try {
  for (let start = 0; start < images.length; start += IMAGES_PER_BULK_PUT) {
    putBatch(images.slice(start, start + IMAGES_PER_BULK_PUT), workDir);
  }
} finally {
  rmSync(workDir, { recursive: true, force: true });
}

const mismatched = (
  await mapInPool(photos, concurrencyFor(kvArgs), async (photo) => {
    const bytes = await fetchPhoto(photo.id, photo.variant, kvArgs);

    return sha256Hex(bytes) === photo.expected.sha256 ? undefined : photo.key;
  })
).filter(Boolean);

if (mismatched.length > 0) {
  console.error(`Restored values differ from the backup:\n${mismatched.join("\n")}`);
  process.exit(1);
}

console.log(`Restored and verified ${images.length} photographs (${photos.length} keys)`);
