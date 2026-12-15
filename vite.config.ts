import { fileURLToPath } from "node:url";

import { cloudflare } from "@cloudflare/vite-plugin";
import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const { LOCAL_STATE_DIR: persistPath, E2E_HOST, E2E_PORT, E2E_ADMIN_SUB } = process.env;

const e2eVars = {
  PUBLIC_ORIGIN: `http://${E2E_HOST}:${E2E_PORT}`,
  ADMIN_GOOGLE_SUB: E2E_ADMIN_SUB ?? ""
};

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    cloudflare(
      persistPath
        ? {
            persistState: { path: persistPath },
            config: (config) => ({ vars: { ...config.vars, ...e2eVars } })
          }
        : undefined
    )
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) }
  }
});
