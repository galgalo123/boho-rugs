import { seedSampleRugs } from "@/db/seed";

async function main() {
  if (process.env.DATABASE_URL) throw new Error("Sample rugs are only for this computer, not the live website.");
  const added = await seedSampleRugs();
  console.log(added ? `Added ${added} sample rugs.` : "There are already rugs saved, so nothing was changed.");
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  },
);
