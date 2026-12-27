import { existsSync } from "node:fs";
import { afterEach, expect, test, vi } from "vitest";
import { getDb } from "@/db/client";
import { isLookOnly } from "@/lib/look-only";
import { lookOnlyGallery, lookOnlyRug, lookOnlyShop } from "@/lib/look-only-rugs";
import { mpesa } from "@/lib/mpesa";

afterEach(() => vi.unstubAllEnvs());

test.each(["VERCEL", "NETLIFY"])("a site with %s set and no database is look-only", (host) => {
  expect(isLookOnly()).toBe(false);
  vi.stubEnv(host, "1");
  expect(isLookOnly()).toBe(true);
  vi.stubEnv("DATABASE_URL", "postgres://somewhere");
  expect(isLookOnly()).toBe(false);
});

test("the look-only copy has no payments and no storage", () => {
  vi.stubEnv("LOOK_ONLY", "1");
  expect(mpesa()).toBeNull();
  expect(() => getDb()).toThrow("no storage");
});

test("every rug in the look-only copy has its own link and its photos", () => {
  const all = [...lookOnlyShop(), ...lookOnlyGallery()];
  expect(all.length).toBeGreaterThan(0);
  expect(new Set(all.map((rug) => rug.slug)).size).toBe(all.length);
  for (const rug of all) {
    expect(lookOnlyRug(rug.slug)).toBe(rug);
    for (const photo of rug.photos) expect(existsSync(`public/${photo.key}`)).toBe(true);
  }
});
