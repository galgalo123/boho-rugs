import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { sampleRugs } from "@/db/sample-rugs";
import { seedSampleRugs } from "@/db/seed";
import { listAll, listShop } from "@/lib/rugs";

test("loads every sample once, in order, with photos that exist", async () => {
  expect(await seedSampleRugs()).toBe(sampleRugs.length);

  const saved = await listAll();
  expect(saved.map((r) => r.slug)).toEqual(sampleRugs.map((r) => r.slug));
  for (const rug of saved) {
    expect(rug.photos).toHaveLength(3);
    for (const p of rug.photos) expect(existsSync(`public/${p.key}`), p.key).toBe(true);
  }
  expect((await listShop()).find((r) => r.slug === "low-sun")).toMatchObject({ priceKes: 32000, lengthCm: 182.88, widthCm: 274.32 });
});

test("leaves the database alone when it already has rugs", async () => {
  expect(await seedSampleRugs()).toBe(0);
  expect(await listAll()).toHaveLength(sampleRugs.length);
});
