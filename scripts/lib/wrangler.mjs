import { execFile, execFileSync } from "node:child_process";
import { join } from "node:path";
import { promisify } from "node:util";

export const ROOT = join(import.meta.dirname, "..", "..");
const WRANGLER = join(ROOT, "node_modules", "wrangler", "bin", "wrangler.js");
const MAX_OUTPUT_BYTES = 64 * 1024 * 1024;
const execFileAsync = promisify(execFile);

export const wrangler = (args, options) =>
  execFileSync(process.execPath, [WRANGLER, ...args], {
    cwd: ROOT,
    maxBuffer: MAX_OUTPUT_BYTES,
    ...options
  });

export const wranglerAsync = (args) =>
  execFileAsync(process.execPath, [WRANGLER, ...args], {
    cwd: ROOT,
    maxBuffer: MAX_OUTPUT_BYTES,
    encoding: "buffer"
  });
