import { addPhoto, createRug, listAll } from "@/lib/rugs";
import { sampleRugs } from "./sample-rugs";

/** Adds the sample rugs to an empty database and returns how many were added. Never touches existing rugs. */
export async function seedSampleRugs(): Promise<number> {
  if ((await listAll()).length) return 0;
  // Lists show the newest first, so the last sample goes in first.
  for (const { slug, ...sample } of [...sampleRugs].reverse()) {
    const rug = await createRug({ ...sample, featured: slug === "low-sun" || slug === "melted-checker" || slug === "eight-ball" });
    for (const n of [1, 2, 3]) await addPhoto(rug.id, { key: `samples/${slug}-${n}.webp`, width: 1200, height: 1500 });
  }
  return sampleRugs.length;
}
