import { sql } from "drizzle-orm";
import { beforeEach, describe, expect, test } from "vitest";
import { getDb } from "@/db/client";
import { photos, rugs, settings } from "@/db/schema";
import {
  addPhoto,
  createRug,
  deleteRug,
  getById,
  getBySlug,
  listAll,
  listFeatured,
  listGallery,
  listShop,
  markSold,
  removePhoto,
  setCover,
  updateRug,
  updateUnchangedRug,
  versionOf,
  type RugInput,
} from "@/lib/rugs";
import { DRAFTS } from "@/lib/content";
import { getSettings, saveSettings } from "@/lib/settings";

const rug = (over: Partial<RugInput> = {}): RugInput => ({
  name: "Sunset",
  description: "Orange and red",
  priceKes: 12000,
  lengthCm: 152.4,
  widthCm: 243.84,
  shape: "rectangle",
  status: "for_sale",
  featured: false,
  ...over,
});
const names = (list: { name: string }[]) => list.map((r) => r.name).sort();
const MISSING = "00000000-0000-4000-8000-000000000000";

beforeEach(async () => {
  const db = await getDb();
  await db.delete(rugs);
  await db.delete(settings);
});

describe("saving rugs", () => {
  test("gives back everything that was saved", async () => {
    const saved = await createRug(rug());
    expect(saved).toEqual({ ...rug(), id: expect.any(String), slug: "sunset", photos: [] });
    expect(await getBySlug("sunset")).toEqual(saved);
  });

  test("allows a rug with no price", async () => {
    expect((await createRug(rug({ priceKes: null }))).priceKes).toBeNull();
  });

  test("gives rugs with the same name different links", async () => {
    expect((await createRug(rug())).slug).toBe("sunset");
    expect((await createRug(rug())).slug).toBe("sunset-2");
    expect((await createRug(rug())).slug).toBe("sunset-3");
  });

  test("copes with two rugs of the same name saved at once", async () => {
    const both = await Promise.all([createRug(rug()), createRug(rug())]);
    expect(both.map((r) => r.slug).sort()).toEqual(["sunset", "sunset-2"]);
  });

  test("makes a simple link from accents and symbols", async () => {
    expect((await createRug(rug({ name: "  Café & Crème! " }))).slug).toBe("cafe-creme");
    expect((await createRug(rug({ name: "🌊" }))).slug).toBe("rug");
  });

  test("keeps the link when a rug is renamed", async () => {
    const { id } = await createRug(rug());
    const updated = await updateRug(id, rug({ name: "Low Sun", priceKes: 15000 }));
    expect(updated).toMatchObject({ id, slug: "sunset", name: "Low Sun", priceKes: 15000 });
  });

  test("says so when the rug to change no longer exists", async () => {
    await expect(updateRug(MISSING, rug())).rejects.toThrow("That rug no longer exists.");
    await expect(markSold(MISSING)).rejects.toThrow("That rug no longer exists.");
  });

  test("finds nothing for an unknown link", async () => {
    expect(await getBySlug("nope")).toBeNull();
  });
});

describe("where rugs appear", () => {
  beforeEach(async () => {
    await createRug(rug({ name: "Sale", featured: true }));
    await createRug(rug({ name: "Held", status: "reserved" }));
    await createRug(rug({ name: "Old", status: "past_work", featured: true }));
    await createRug(rug({ name: "Secret", status: "hidden", featured: true }));
  });

  test("the shop has rugs for sale and reserved rugs", async () => {
    expect(names(await listShop())).toEqual(["Held", "Sale"]);
  });

  test("the gallery has past work only", async () => {
    expect(names(await listGallery())).toEqual(["Old"]);
  });

  test("featured rugs never include hidden ones", async () => {
    expect(names(await listFeatured())).toEqual(["Old", "Sale"]);
  });

  test("the owner sees every rug, newest first", async () => {
    expect((await listAll()).map((r) => r.name)).toEqual(["Secret", "Old", "Held", "Sale"]);
  });

  test("a sold rug moves from the shop to the gallery", async () => {
    const sale = (await listShop()).find((r) => r.name === "Sale")!;
    expect((await markSold(sale.id)).status).toBe("past_work");
    expect(names(await listShop())).toEqual(["Held"]);
    expect(names(await listGallery())).toEqual(["Old", "Sale"]);
  });
});

describe("photos", () => {
  const order = async () => (await getBySlug("sunset"))!.photos.map((p) => [p.key, p.position]);
  const withPhotos = async () => {
    const { id } = await createRug(rug());
    const added = [];
    for (const key of ["a", "b", "c"]) added.push(await addPhoto(id, { key, width: 1200, height: 1500 }));
    return { id, added };
  };

  test("stay in the order they were added, the first as cover", async () => {
    const { added } = await withPhotos();
    expect(added[0]).toEqual({ id: expect.any(String), key: "a", width: 1200, height: 1500, position: 0 });
    expect(await order()).toEqual([["a", 0], ["b", 1], ["c", 2]]);
    expect((await listShop())[0].photos.map((p) => p.key)).toEqual(["a", "b", "c"]);
  });

  test("get different positions when uploaded at the same time", async () => {
    const { id } = await createRug(rug());
    await Promise.all(["a", "b", "c", "d"].map((key) => addPhoto(id, { key, width: 1, height: 1 })));
    expect((await order()).map(([, position]) => position)).toEqual([0, 1, 2, 3]);
  });

  test("a new cover moves to the front and the rest keep their order", async () => {
    const { added } = await withPhotos();
    await setCover(added[2].id);
    expect(await order()).toEqual([["c", 0], ["a", 1], ["b", 2]]);
  });

  test("removing the cover makes the next photo the cover", async () => {
    const { added } = await withPhotos();
    await removePhoto(added[0].id);
    expect(await order()).toEqual([["b", 0], ["c", 1]]);
  });

  test("cannot be added to a rug that no longer exists", async () => {
    await expect(addPhoto(MISSING, { key: "a", width: 1, height: 1 })).rejects.toThrow("That rug no longer exists.");
  });

  test("are deleted with their rug, leaving other rugs alone", async () => {
    const { id } = await withPhotos();
    const other = await createRug(rug({ name: "Other" }));
    await addPhoto(other.id, { key: "z", width: 1, height: 1 });
    await deleteRug(id);
    expect(names(await listAll())).toEqual(["Other"]);
    expect((await (await getDb()).select().from(photos)).map((p) => p.key)).toEqual(["z"]);
  });
});

describe("settings", () => {
  test("start with the business WhatsApp number, and our own page texts", async () => {
    expect(await getSettings()).toEqual({ whatsappNumber: "+254 110 671 507", about: DRAFTS.about, care: DRAFTS.care, faq: DRAFTS.faq, policies: DRAFTS.policies });
  });

  test("saving our draft unchanged does not freeze it", async () => {
    await saveSettings(await getSettings());
    const db = await getDb();
    const [row] = await db.select().from(settings);
    expect([row.about, row.care, row.faq, row.policies]).toEqual(["", "", "", ""]);
    // What Settings stored before, typed by a browser with its own line endings.
    const before = DRAFTS.care.replace("Your rug is acrylic yarn, tufted by hand through monk’s cloth, glued", "Your rug is tufted by hand with acrylic yarn, glued").replace("The glue and the cloth are the parts to protect", "The glue is the part to protect").replace("turn it over. The cloth inside the rug stays damp longer than the yarn, so wait until the back is dry all the way through before you put it down again.", "turn it over so the back dries fully too.").replace("- Use hot water. It can shrink the cloth your rug is tufted on.\n", "");
    await saveSettings({ ...(await getSettings()), care: before.replace(/\n/g, "\r\n") });
    expect((await getSettings()).care).toBe(DRAFTS.care);
    await saveSettings({ ...(await getSettings()), care: `${before} Mine.` });
    expect((await getSettings()).care).toBe(`${before} Mine.`);
  });

  test("the owner’s own Questions say the balance is due after delivery", async () => {
    await saveSettings({ ...(await getSettings()), faq: "# Mine?\nYes. You see the finished rug, then pay the balance before we send it." });
    expect((await getSettings()).faq).toBe("# Mine?\nYes. We show you the finished rug before we send it, and you pay the balance after it’s delivered.");
  });

  test("keep the last saved version", async () => {
    const mine = { whatsappNumber: "0712 345 678", about: "Hi", care: "Vacuum", faq: "Q", policies: "P" };
    await saveSettings({ ...mine, about: "First" });
    await saveSettings(mine);
    expect(await getSettings()).toEqual(mine);
  });
});

test("every table is closed to the public API", async () => {
  const db = await getDb();
  const open = await db.execute(sql`select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`);
  expect((open as unknown as { rows: unknown[] }).rows).toEqual([]);
});

describe("cleaning up photo files", () => {
  const add = (rugId: string, key: string) => addPhoto(rugId, { key, width: 1, height: 1 });

  test("removing a photo says which file is no longer needed", async () => {
    const { id } = await createRug(rug());
    const photo = await add(id, "rugs/a.webp");
    expect(await removePhoto(photo.id)).toBe("rugs/a.webp");
    expect(await removePhoto(photo.id)).toBeNull();
  });

  test("deleting a rug says which files are no longer needed", async () => {
    const { id } = await createRug(rug());
    await add(id, "rugs/a.webp");
    await add(id, "rugs/b.webp");
    expect((await deleteRug(id)).sort()).toEqual(["rugs/a.webp", "rugs/b.webp"]);
    expect(await deleteRug(id)).toEqual([]);
  });
});

test("finds a rug to edit, and nothing for a made-up address", async () => {
  const saved = await createRug(rug());
  expect(await getById(saved.id)).toEqual(saved);
  expect(await getById(MISSING)).toBeNull();
  expect(await getById("nonsense")).toBeNull();
});

test("details are saved only if the rug has not changed since it was opened", async () => {
  const opened = await createRug(rug());
  const saved = await updateUnchangedRug(opened.id, rug({ name: "Dusk" }), versionOf(opened));
  expect(saved?.name).toBe("Dusk");
  await markSold(opened.id);
  expect(await updateUnchangedRug(opened.id, rug({ name: "Noon" }), versionOf(saved!))).toBeNull();
  expect(await getById(opened.id)).toMatchObject({ name: "Dusk", status: "past_work" });
});
