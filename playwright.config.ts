import { defineConfig, devices } from "@playwright/test";
import { defineBddConfig } from "playwright-bdd";

import { E2E_ADMIN_SUB, E2E_HOST, E2E_ORIGIN, E2E_PORT } from "./e2e/support/e2eEnvironment";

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
  use: { baseURL: E2E_ORIGIN },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["iPhone 14"], defaultBrowserType: "chromium" } }
  ],
  webServer: {
    command: "node scripts/e2eServer.mjs",
    url: E2E_ORIGIN,
    timeout: 240_000,
    env: {
      LOCAL_STATE_DIR,
      E2E_HOST,
      E2E_PORT: String(E2E_PORT),
      E2E_ADMIN_SUB
    }
  }
});
