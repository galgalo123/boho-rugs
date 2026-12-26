import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": import.meta.dirname } },
  // Tests always use a throwaway database in memory, never real rugs.
  test: { env: { DATABASE_URL: "", LOCAL_DB_DIR: "memory://" } },
});
