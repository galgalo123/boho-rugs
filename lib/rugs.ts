import { and, asc, desc, eq, inArray, ne, sql, type SQL } from "drizzle-orm";
import { getDb, type Db } from "@/db/client";
import { photos, rugs, type STATUSES } from "@/db/schema";
import type { Shape } from "./size";

export type Status = (typeof STATUSES)[number];

/** Position 0 is the cover. */
export type Photo = { id: string; key: string; width: number; height: number; position: number };

export type Rug = {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceKes: number | null;
  lengthCm: number;
  widthCm: number;
  shape: Shape;
  status: Status;
  featured: boolean;
  photos: Photo[];
};

export type RugInput = Omit<Rug, "id" | "slug" | "photos">;

type Executor = Pick<Db, "select" | "update">;

const photoColumns = { id: photos.id, key: photos.key, width: photos.width, height: photos.height, position: photos.position };

/** Picks out the editable fields, so nothing else can be changed by accident. */
const editable = (i: RugInput) => ({
  name: i.name,
  description: i.description,
  priceKes: i.priceKes,
  lengthCm: i.lengthCm,
  widthCm: i.widthCm,
  shape: i.shape,
  status: i.status,
  featured: i.featured,
});

function missingRug(): never {
  throw new Error("That rug no longer exists.");
}

function slugify(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "rug";
}

async function find(where?: SQL): Promise<Rug[]> {
  const db = await getDb();
  const rows = await db.select().from(rugs).where(where).orderBy(desc(rugs.createdAt));
  if (!rows.length) return [];

  const ids = rows.map((r) => r.id);
  const all = await db.select({ rugId: photos.rugId, ...photoColumns }).from(photos).where(inArray(photos.rugId, ids)).orderBy(asc(photos.position));
  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    ...editable(r),
    photos: all.filter((p) => p.rugId === r.id).map(({ id, key, width, height, position }) => ({ id, key, width, height, position })),
  }));
}

const findById = async (id: string) => (await find(eq(rugs.id, id)))[0] ?? missingRug();

export const listAll = () => find();
export const listShop = () => find(inArray(rugs.status, ["for_sale", "reserved"]));
export const listGallery = () => find(eq(rugs.status, "past_work"));
export const listFeatured = () => find(and(rugs.featured, ne(rugs.status, "hidden")));
/** Includes hidden rugs: the page decides what to show for them. */
export const getBySlug = async (slug: string): Promise<Rug | null> => (await find(eq(rugs.slug, slug)))[0] ?? null;

export const isId = (id: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

export const getById = async (id: string): Promise<Rug | null> => (isId(id) ? ((await find(eq(rugs.id, id)))[0] ?? null) : null);

export async function rugExists(id: string): Promise<boolean> {
  if (!isId(id)) return false;
  const db = await getDb();
  return (await db.$count(rugs, eq(rugs.id, id))) > 0;
}

export async function createRug(input: RugInput): Promise<Rug> {
  const db = await getDb();
  const base = slugify(input.name);
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const [row] = await db.insert(rugs).values({ ...editable(input), slug }).onConflictDoNothing({ target: rugs.slug }).returning({ id: rugs.id });
    if (row) return findById(row.id);
  }
}

/** The link stays the same when the name changes, so links people have shared keep working. */
export async function updateRug(id: string, input: RugInput): Promise<Rug> {
  const db = await getDb();
  await db.update(rugs).set(editable(input)).where(eq(rugs.id, id));
  return findById(id);
}

/** Changes whenever the rug's details do. */
export const versionOf = (rug: RugInput) => JSON.stringify(Object.values(editable(rug)));

/** Saves only if the rug is still as it was when the owner opened it. Otherwise gives back null and saves nothing. */
export async function updateUnchangedRug(id: string, input: RugInput, version: string): Promise<Rug | null> {
  const db = await getDb();
  const saved = await db.transaction(async (tx) => {
    const [now] = await tx.select().from(rugs).where(eq(rugs.id, id)).for("update");
    if (!now) missingRug();
    if (versionOf(now) !== version) return false;
    await tx.update(rugs).set(editable(input)).where(eq(rugs.id, id));
    return true;
  });
  return saved ? findById(id) : null;
}

export async function markSold(id: string): Promise<Rug> {
  const db = await getDb();
  await db.update(rugs).set({ status: "past_work" }).where(eq(rugs.id, id));
  return findById(id);
}

/** Gives back the photo files that no rug uses any more. */
export async function deleteRug(id: string): Promise<string[]> {
  const db = await getDb();
  return db.transaction(async (tx) => {
    // Held first, so a photo being added at the same moment is either included here or refused.
    await tx.select({ id: rugs.id }).from(rugs).where(eq(rugs.id, id)).for("update");
    const gone = await tx.delete(photos).where(eq(photos.rugId, id)).returning({ key: photos.key });
    await tx.delete(rugs).where(eq(rugs.id, id));
    return gone.map((p) => p.key);
  });
}

/** Holds the rug until the change is finished, so two photo changes at once cannot clash. */
async function lockRug(tx: Executor, rugId: string): Promise<void> {
  const [row] = await tx.select({ id: rugs.id }).from(rugs).where(eq(rugs.id, rugId)).for("update");
  if (!row) missingRug();
}

/** With an id that was already used on this rug, gives back that photo instead of adding it twice. */
export async function addPhoto(rugId: string, photo: Pick<Photo, "key" | "width" | "height"> & { id?: string }): Promise<Photo> {
  const db = await getDb();
  return db.transaction(async (tx) => {
    await lockRug(tx, rugId);
    if (photo.id) {
      const [before] = await tx.select(photoColumns).from(photos).where(and(eq(photos.id, photo.id), eq(photos.rugId, rugId)));
      if (before) return before;
    }
    const position = await tx.$count(photos, eq(photos.rugId, rugId));
    const { id, key, width, height } = photo;
    const [added] = await tx.insert(photos).values({ id, rugId, key, width, height, position }).returning(photoColumns);
    return added;
  });
}

/** Gives back the photo file that is no longer used, or null if the photo was already gone. */
export async function removePhoto(photoId: string): Promise<string | null> {
  const db = await getDb();
  return db.transaction(async (tx) => {
    const rugId = await lockRugOfPhoto(tx, photoId);
    const [gone] = await tx.delete(photos).where(eq(photos.id, photoId)).returning({ key: photos.key, position: photos.position });
    if (!rugId || !gone) return null;
    await tx.update(photos).set({ position: sql`${photos.position} - 1` }).where(and(eq(photos.rugId, rugId), sql`${photos.position} > ${gone.position}`));
    return gone.key;
  });
}

/** Does nothing if the photo is already gone. */
export async function setCover(photoId: string): Promise<void> {
  const db = await getDb();
  await db.transaction(async (tx) => {
    const rugId = await lockRugOfPhoto(tx, photoId);
    const [chosen] = await tx.select({ position: photos.position }).from(photos).where(eq(photos.id, photoId));
    if (!rugId || !chosen) return;
    await tx.update(photos).set({ position: sql`${photos.position} + 1` }).where(and(eq(photos.rugId, rugId), sql`${photos.position} < ${chosen.position}`));
    await tx.update(photos).set({ position: 0 }).where(eq(photos.id, photoId));
  });
}

async function lockRugOfPhoto(tx: Executor, photoId: string): Promise<string | null> {
  const [photo] = await tx.select({ rugId: photos.rugId }).from(photos).where(eq(photos.id, photoId));
  if (!photo) return null;
  await lockRug(tx, photo.rugId);
  return photo.rugId;
}
