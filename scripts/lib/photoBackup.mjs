import { createHash } from "node:crypto";

import { wranglerAsync } from "./wrangler.mjs";

export const PHOTO_VARIANTS = ["large", "thumb"];
const REMOTE_CONCURRENCY = 4;

export const photoKey = (id, variant) => `img:${id}:${variant}`;

export const photoFileName = (id, variant) => `${id}-${variant}.webp`;

export const sha256Hex = (bytes) => createHash("sha256").update(bytes).digest("hex");

export const isWebp = (bytes) =>
  bytes.length >= 12 &&
  bytes.toString("ascii", 0, 4) === "RIFF" &&
  bytes.toString("ascii", 8, 12) === "WEBP";

/**
 * The stored bytes of one variant. `wrangler kv key get` exits 0 and prints "Value not found" for
 * a missing key, so callers must check the bytes rather than the exit code.
 */
export const fetchPhoto = async (id, variant, kvArgs) => {
  const { stdout } = await wranglerAsync(["kv", "key", "get", photoKey(id, variant), ...kvArgs]);

  return stdout;
};

/** Parallel `wrangler` calls for a KV target: local state breaks under concurrent access. */
export const concurrencyFor = (kvArgs) => (kvArgs.includes("--remote") ? REMOTE_CONCURRENCY : 1);

export const mapInPool = async (items, limit, task) => {
  const results = new Array(items.length);
  let nextIndex = 0;

  const runWorker = async () => {
    while (nextIndex < items.length) {
      const index = nextIndex++;
      results[index] = await task(items[index]);
    }
  };

  await Promise.all(Array.from({ length: limit }, runWorker));

  return results;
};
