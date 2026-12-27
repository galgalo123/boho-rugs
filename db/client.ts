import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { isLookOnly } from "@/lib/look-only";
import { lockFolder } from "./lock";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const MIGRATIONS = { migrationsFolder: "db/migrations" };

/** Online: Supabase. Tables are updated on purpose with `npm run migrate`, never by a visitor's request. */
async function connectOnline(url: string): Promise<Db> {
  const { openOnline } = await import("./online");
  const { drizzle } = await import("drizzle-orm/postgres-js");
  return drizzle(openOnline(url), { schema }) as unknown as Db;
}

/** On the owner's computer: a database in a folder. Only one program may have it open at a time. */
async function connectLocal(dir: string): Promise<Db> {
  const { mkdir } = await import("node:fs/promises");
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  if (!dir.startsWith("memory://")) {
    await mkdir(dir, { recursive: true });
    lockFolder(`${dir}.lock`);
  }
  const db = drizzle(new PGlite(dir), { schema });
  await migrate(db, MIGRATIONS);
  return db as unknown as Db;
}

// Kept on globalThis so the preview's live reload does not open the database twice.
const store = globalThis as typeof globalThis & { bohoDb?: Promise<Db>; bohoTables?: Promise<Db> };
let upToDate: Promise<Db> | undefined;

/**
 * A preview can stay open while the website changes. When a change reloads this file, tables that are new since the
 * database was opened are added, so nobody has to restart it. One reload waits for another, never both at once.
 */
async function addNewTables(earlier: Promise<Db>): Promise<Db> {
  const { migrate } = await import("drizzle-orm/pglite/migrator");
  const db = await earlier;
  await migrate(db as unknown as Parameters<typeof migrate>[0], MIGRATIONS);
  return db;
}

export function getDb(): Promise<Db> {
  if (isLookOnly()) throw new Error("The look-only copy has no storage.");
  const url = process.env.DATABASE_URL;
  store.bohoDb ??= (url ? connectOnline(url) : connectLocal(process.env.LOCAL_DB_DIR ?? ".data/db")).catch((error) => {
    store.bohoDb = undefined; // Let the next request try again.
    throw error;
  });
  if (url || process.env.NODE_ENV !== "development") return store.bohoDb;

  const opened = store.bohoDb;
  upToDate ??= store.bohoTables = addNewTables((store.bohoTables ?? opened).catch(() => opened)).catch((error) => {
    upToDate = undefined;
    throw error;
  });
  return upToDate;
}
