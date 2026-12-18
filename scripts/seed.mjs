import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { photoKey } from "./lib/photoBackup.mjs";
import { IMAGES_DIR, LOCAL_DIR, PORTRAITS_SQL, SEED_DIR, VARIANT_FILE } from "./lib/seedFiles.mjs";
import { wrangler } from "./lib/wrangler.mjs";

const photoEntries = [IMAGES_DIR, LOCAL_DIR].filter(existsSync).flatMap((directory) =>
  readdirSync(directory)
    .filter((fileName) => VARIANT_FILE.test(fileName))
    .map((fileName) => {
      const { id, variant } = fileName.match(VARIANT_FILE).groups;

      return {
        key: photoKey(id, variant),
        value: readFileSync(join(directory, fileName)).toString("base64"),
        base64: true
      };
    })
);

for (const sqlFile of [join(SEED_DIR, "seed.sql"), PORTRAITS_SQL].filter(existsSync)) {
  wrangler(["d1", "execute", "karmic-runes", "--local", "--file", sqlFile], { stdio: "inherit" });
}

const workDir = mkdtempSync(join(tmpdir(), "karmic-runes-seed-"));
const bulkFile = join(workDir, "photos.json");

try {
  writeFileSync(bulkFile, JSON.stringify(photoEntries));
  wrangler(["kv", "bulk", "put", bulkFile, "--binding", "PHOTOS", "--local"], { stdio: "inherit" });
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
