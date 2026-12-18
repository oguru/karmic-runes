import { join } from "node:path";

export const SEED_DIR = join(import.meta.dirname, "..", "seed");
export const IMAGES_DIR = join(SEED_DIR, "images");

/** Git-ignored: this machine's own photographs, so none of it is committed. */
export const LOCAL_DIR = join(SEED_DIR, "local");
export const ORIGINALS_DIR = join(LOCAL_DIR, "originals");
export const PORTRAITS_SQL = join(LOCAL_DIR, "portraits.sql");

export const VARIANT_FILE = /^(?<id>[\w-]{22})\.(?<variant>large|thumb)\.webp$/;
