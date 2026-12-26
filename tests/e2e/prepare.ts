import { rmSync } from "node:fs";
import { seedSampleRugs } from "@/db/seed";
import { savePassword } from "@/lib/auth";

async function main() {
  if (process.env.LOCAL_DB_DIR !== ".data/e2e/db" || process.env.DATABASE_URL) throw new Error("Only run this through Playwright.");
  rmSync(".data/e2e", { recursive: true, force: true });
  await savePassword(process.env.E2E_PASSWORD!);
  await seedSampleRugs();
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
