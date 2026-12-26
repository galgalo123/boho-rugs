import { existsSync } from "node:fs";
import { readdir, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { NextRequest } from "next/server";
import sharp from "sharp";
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import { POST } from "@/app/api/admin/photos/route";
import { GET } from "@/app/media/[...key]/route";
import { getDb } from "@/db/client";
import { rugs } from "@/db/schema";
import { createSession, savePassword } from "@/lib/auth";
import { processPhoto } from "@/lib/photos";
import { createRug, getBySlug } from "@/lib/rugs";
import { localStorage, storage, supabaseStorage } from "@/lib/storage";
import { TEST_PASSWORD } from "./fixtures/password";

const picture = (width: number, height: number) => sharp({ create: { width, height, channels: 3, background: "#1652f0" } });
const UNREADABLE = "That file isn't a photo we can read";
const MISSING = "00000000-0000-4000-8000-000000000000";

afterAll(() => rm(".data/test-photos", { recursive: true, force: true }));

describe("processing a photo", () => {
  test("turns a sideways phone photo upright, shrinks it and removes hidden details", async () => {
    const original = await picture(4000, 3000)
      .withExif({ IFD0: { Make: "Phone" }, IFD3: { GPSLatitudeRef: "S", GPSLatitude: "1/1 17/1 0/1" } })
      .withMetadata({ orientation: 6 })
      .jpeg()
      .toBuffer();
    expect((await sharp(original).metadata()).exif).toBeDefined();

    const photo = await processPhoto(original);
    expect([photo.width, photo.height]).toEqual([1500, 2000]);
    const saved = await sharp(photo.data).metadata();
    expect(saved).toMatchObject({ format: "webp", width: 1500, height: 2000 });
    expect(saved.exif).toBeUndefined();
    expect(saved.orientation).toBeUndefined();
  });

  test("does not stretch a small photo", async () => {
    const photo = await processPhoto(await picture(800, 600).png().toBuffer());
    expect([photo.width, photo.height]).toEqual([800, 600]);
  });

  test.each([
    ["text", Buffer.from("not a photo")],
    ["an empty file", Buffer.alloc(0)],
    ["a drawing file that can hold code", Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>')],
  ])("refuses %s", async (_, file) => {
    await expect(processPhoto(file)).rejects.toThrow(UNREADABLE);
  });
});

describe("uploading", () => {
  let cookie = "";
  let rugId = "";
  beforeAll(async () => {
    await savePassword(TEST_PASSWORD);
    cookie = `boho_owner=${await createSession()}`;
  });
  beforeEach(async () => {
    await (await getDb()).delete(rugs);
    rugId = (await createRug({ name: "Test", description: "", priceKes: 1, lengthCm: 1, widthCm: 1, shape: "round", status: "for_sale", featured: false })).id;
  });

  const upload = async (file: Buffer | null, { id = rugId, as = cookie, uploadId = "" } = {}) => {
    const body = new FormData();
    if (uploadId) body.set("uploadId", uploadId);
    body.set("rugId", id);
    if (file) body.set("file", new File([new Uint8Array(file)], "rug.jpg", { type: "image/jpeg" }));
    const response = await POST(new NextRequest("http://localhost/api/admin/photos", { method: "POST", body, headers: { cookie: as } }));
    return { status: response.status, body: await response.json() };
  };
  const jpeg = () => picture(300, 200).jpeg().toBuffer();

  test("is refused without signing in", async () => {
    expect((await upload(await jpeg(), { as: "" })).status).toBe(401);
    expect((await upload(await jpeg(), { as: "boho_owner=made-up" })).status).toBe(401);
    expect((await getBySlug("test"))!.photos).toEqual([]);
  });

  test("saves the photo on the rug and serves it back", async () => {
    const { status, body: saved } = await upload(await jpeg());
    expect(status).toBe(201);
    const { url, ...body } = saved;
    expect(url).toBe(`/media/${body.key}`);
    expect(body).toEqual({ id: expect.any(String), key: expect.stringMatching(/\.webp$/), width: 300, height: 200, position: 0 });
    expect((await getBySlug("test"))!.photos).toEqual([body]);

    const response = await GET(new Request("http://localhost"), { params: Promise.resolve({ key: body.key.split("/") }) });
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/webp");
    expect((await sharp(Buffer.from(await response.arrayBuffer())).metadata()).width).toBe(300);
  });

  test("trying again after a lost reply does not add the photo twice", async () => {
    const uploadId = "11111111-1111-4111-8111-111111111111";
    const first = await upload(await jpeg(), { uploadId });
    const again = await upload(await jpeg(), { uploadId });
    expect([first.status, again.status]).toEqual([201, 201]);
    expect(again.body).toEqual(first.body);
    expect((await getBySlug("test"))!.photos).toHaveLength(1);
    expect(await readdir(`.data/test-photos/rugs/${rugId}`)).toHaveLength(1);
  });

  test("explains when the file is not a photo", async () => {
    expect(await upload(Buffer.from("just text"))).toEqual({ status: 415, body: { error: UNREADABLE } });
  });

  test("explains when a file is missing or far too big", async () => {
    expect((await upload(null)).status).toBe(400);
    expect((await upload(Buffer.alloc(16 * 1024 * 1024))).status).toBe(413);
  });

  test("refuses a rug that does not exist", async () => {
    expect((await upload(await jpeg(), { id: MISSING })).status).toBe(404);
    expect((await upload(await jpeg(), { id: "nonsense" })).status).toBe(404);
  });
});

describe("photo files on this computer", () => {
  test("can be removed, and removing twice is fine", async () => {
    await localStorage.put("rugs/a/b.webp", Buffer.from("x"));
    expect(await readFile(".data/test-photos/rugs/a/b.webp", "utf8")).toBe("x");
    await localStorage.remove("rugs/a/b.webp");
    await localStorage.remove("rugs/a/b.webp");
    expect(existsSync(".data/test-photos/rugs/a/b.webp")).toBe(false);
  });

  test("have a web address, and samples use the one they already have", () => {
    expect(storage.url("rugs/a/b.webp")).toBe("/media/rugs/a/b.webp");
    expect(storage.url("samples/puddle-1.webp")).toBe("/samples/puddle-1.webp");
  });

  test.each([["..", ".env.local"], ["..", "..", "package.json"], ["rugs", "..", "..", "x.webp"], ["..\\..\\.env.local"], ["C:", "x.webp"], ["rugs", "missing.webp"]])(
    "nothing outside the photo folder can be opened: %s %s",
    async (...key) => {
      const response = await GET(new Request("http://localhost"), { params: Promise.resolve({ key: key.filter(Boolean) }) });
      expect(response.status).toBe(404);
    },
  );

  test("nothing outside the photo folder can be written", async () => {
    await expect(localStorage.put("../escape.webp", Buffer.from("x"))).rejects.toThrow("Bad photo name");
    expect(existsSync(".data/escape.webp")).toBe(false);
  });
});

test("online photos are sent to and removed from Supabase", async () => {
  const seen: string[] = [];
  const server = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    seen.push([req.method, req.url, req.headers.apikey, req.headers.authorization ?? "no bearer", req.headers["content-type"], body].join(" | "));
    res.statusCode = req.url?.includes("fail") ? 500 : 200;
    res.end("{}");
  }).listen(0);
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const online = supabaseStorage(base, "sb_secret_test");

  await online.put("rugs/a.webp", Buffer.from("photo"));
  await online.remove("rugs/a.webp");
  await expect(online.put("rugs/fail.webp", Buffer.from("x"))).rejects.toThrow("The photo could not be saved online");
  // Supabase's older keys go in both places.
  await supabaseStorage(base, "eyJold").put("rugs/b.webp", Buffer.from("photo"));
  server.close();
  expect(seen.at(-1)).toContain("| eyJold | Bearer eyJold |");

  expect(seen[0]).toBe("POST | /storage/v1/object/photos/rugs/a.webp | sb_secret_test | no bearer | image/webp | photo");
  expect(seen[1]).toContain("DELETE | /storage/v1/object/photos | sb_secret_test | no bearer | application/json");
  expect(seen[1]).toContain('{"prefixes":["rugs/a.webp"]}');
  expect(online.url("rugs/a.webp")).toBe(`${base}/storage/v1/object/public/photos/rugs/a.webp`);
});

test("sample photos belong to the website, so removing one from a rug leaves the file alone", async () => {
  await localStorage.put("samples/keep.webp", Buffer.from("x"));
  await storage.remove("samples/keep.webp");
  expect(existsSync(".data/test-photos/samples/keep.webp")).toBe(true);
});

test("live rugs with photos kept on this computer, or the other way round, is refused", async () => {
  vi.stubEnv("DATABASE_URL", "postgres://live");
  await expect(storage.put("rugs/a.webp", Buffer.from("x"))).rejects.toThrow("DATABASE_URL and SUPABASE_URL");
  vi.stubEnv("DATABASE_URL", "");
  vi.stubEnv("SUPABASE_URL", "https://live.example");
  await expect(storage.put("rugs/a.webp", Buffer.from("x"))).rejects.toThrow("DATABASE_URL and SUPABASE_URL");
  vi.unstubAllEnvs();
});
