import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { photoKey } from "./lib/photoBackup.mjs";
import { wrangler } from "./lib/wrangler.mjs";

const SEED_DIR = join(import.meta.dirname, "seed");
const IMAGES_DIR = join(SEED_DIR, "images");
const VARIANT_FILE = /^(?<id>[\w-]{22})\.(?<variant>large|thumb)\.webp$/;

const photoEntries = readdirSync(IMAGES_DIR).map((fileName) => {
  const { id, variant } = fileName.match(VARIANT_FILE).groups;

  return {
    key: photoKey(id, variant),
    value: readFileSync(join(IMAGES_DIR, fileName)).toString("base64"),
    base64: true
  };
});

wrangler(["d1", "execute", "karmic-runes", "--local", "--file", join(SEED_DIR, "seed.sql")], {
  stdio: "inherit"
});

const workDir = mkdtempSync(join(tmpdir(), "karmic-runes-seed-"));
const bulkFile = join(workDir, "photos.json");

try {
  writeFileSync(bulkFile, JSON.stringify(photoEntries));
  wrangler(["kv", "bulk", "put", bulkFile, "--binding", "PHOTOS", "--local"], { stdio: "inherit" });
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
