import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const SEED_DIR = join(import.meta.dirname, "seed");
const IMAGES_DIR = join(SEED_DIR, "images");
const WRANGLER = join(import.meta.dirname, "..", "node_modules", "wrangler", "bin", "wrangler.js");
const VARIANT_FILE = /^(?<id>[\w-]{22})\.(?<variant>large|thumb)\.webp$/;

const wrangler = (...args) => execFileSync(process.execPath, [WRANGLER, ...args], { stdio: "inherit" });

const photoEntries = readdirSync(IMAGES_DIR).map((fileName) => {
  const { id, variant } = fileName.match(VARIANT_FILE).groups;

  return {
    key: `img:${id}:${variant}`,
    value: readFileSync(join(IMAGES_DIR, fileName)).toString("base64"),
    base64: true
  };
});

wrangler("d1", "execute", "karmic-runes", "--local", "--file", join(SEED_DIR, "seed.sql"));

const workDir = mkdtempSync(join(tmpdir(), "karmic-runes-seed-"));
const bulkFile = join(workDir, "photos.json");

try {
  writeFileSync(bulkFile, JSON.stringify(photoEntries));
  wrangler("kv", "bulk", "put", bulkFile, "--binding", "PHOTOS", "--local");
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
