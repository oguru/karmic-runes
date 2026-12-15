import { fileURLToPath } from "node:url";

import { cloudflare } from "@cloudflare/vite-plugin";
import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const { LOCAL_STATE_DIR: persistPath, E2E_HOST, E2E_PORT, E2E_ADMIN_SUB } = process.env;

const e2eVars = {
  PUBLIC_ORIGIN: `http://${E2E_HOST}:${E2E_PORT}`,
  ADMIN_GOOGLE_SUB: E2E_ADMIN_SUB ?? "",
  GOOGLE_CLIENT_ID: "e2e-google-client-id",
  TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
  TURNSTILE_SECRET: "1x0000000000000000000000000000000AA",
  AUTH_COOKIE_SECRET: "e2e-auth-cookie-secret",
  IP_HASH_SECRET: "e2e-ip-hash-secret"
};

/** Paths only Vite's dev server answers (client, React refresh, source modules, dependencies). */
const DEV_SERVER_PATHS = ["!/@*", "!/src/*", "!/node_modules/*"];

export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    cloudflare({
      ...(persistPath && { persistState: { path: persistPath } }),
      config: (config) => ({
        ...(persistPath && { vars: { ...config.vars, ...e2eVars } }),
        ...(command === "serve" && { assets: { run_worker_first: DEV_SERVER_PATHS } })
      })
    })
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) }
  },
  server: {
    port: 5174
  }
}));
