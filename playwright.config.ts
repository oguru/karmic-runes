import { defineConfig, devices } from "@playwright/test";
import { defineBddConfig } from "playwright-bdd";

const HOST = "127.0.0.1";
const PORT = 4173;
const LOCAL_STATE_DIR = `${import.meta.dirname}/.e2e-state`;

process.env.LOCAL_STATE_DIR = LOCAL_STATE_DIR;

const testDir = defineBddConfig({
  features: "e2e/features/**/*.feature",
  steps: "e2e/steps/**/*.ts",
  tags: "not @planned and not @postponed and not @wip"
});

export default defineConfig({
  testDir,
  workers: 1,
  reporter: "list",
  use: { baseURL: `http://${HOST}:${PORT}` },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 14"], defaultBrowserType: "chromium" } }
  ],
  webServer: {
    command: "node scripts/e2eServer.mjs",
    url: `http://${HOST}:${PORT}`,
    timeout: 240_000,
    env: { LOCAL_STATE_DIR, E2E_HOST: HOST, E2E_PORT: String(PORT) }
  }
});
