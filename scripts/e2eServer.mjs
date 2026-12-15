import { execFileSync, spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const { LOCAL_STATE_DIR, E2E_HOST, E2E_PORT } = process.env;

if (!LOCAL_STATE_DIR || !E2E_HOST || !E2E_PORT) {
  throw new Error("LOCAL_STATE_DIR, E2E_HOST and E2E_PORT must be set");
}

const node = (script, ...args) => [process.execPath, [join(ROOT, "node_modules", script), ...args]];
const run = (script, ...args) => execFileSync(...node(script, ...args), { cwd: ROOT, stdio: "inherit" });

rmSync(LOCAL_STATE_DIR, { recursive: true, force: true });

run("wrangler/bin/wrangler.js", "d1", "migrations", "apply", "karmic-runes", "--local", "--persist-to", LOCAL_STATE_DIR);
run("vite/bin/vite.js", "build");

const [command, args] = node("vite/bin/vite.js", "preview", "--host", E2E_HOST, "--port", E2E_PORT, "--strictPort");
const server = spawn(command, args, { cwd: ROOT, stdio: "inherit" });

server.on("exit", (code) => process.exit(code ?? 1));