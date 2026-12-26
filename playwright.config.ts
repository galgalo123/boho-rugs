import { randomBytes } from "node:crypto";
import { defineConfig } from "@playwright/test";

// A new throwaway password on every run. Never the owner's.
const password = (process.env.E2E_PASSWORD ??= randomBytes(12).toString("base64url"));

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: 1,
  use: {
    baseURL: "http://localhost:3002",
    channel: "msedge",
    viewport: { width: 375, height: 812 },
    hasTouch: true,
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npx tsx tests/e2e/prepare.ts && npx next build && npx next start -p 3002",
    url: "http://localhost:3002/admin/login",
    timeout: 180_000,
    // Its own database and photo folder, so the owner's rugs are never touched.
    env: {
      DATABASE_URL: "",
      SUPABASE_URL: "",
      LOCAL_DB_DIR: ".data/e2e/db",
      LOCAL_PHOTO_DIR: ".data/e2e/photos",
      SESSION_SECRET: randomBytes(32).toString("hex"),
      E2E_PASSWORD: password,
    },
  },
});
