import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": import.meta.dirname } },
  test: {
    include: ["tests/*.test.ts"],
    testTimeout: 30_000,
    hookTimeout: 30_000,
    env: {
      // Tests always use a throwaway database and photo folder, never real rugs.
      DATABASE_URL: "",
      LOCAL_DB_DIR: "memory://",
      LOCAL_PHOTO_DIR: ".data/test-photos",
      SUPABASE_URL: "",
      SESSION_SECRET: "only-for-tests-only-for-tests-only-for-tests",
    },
  },
});
