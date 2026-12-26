import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { lockFolder } from "./lock";
import * as schema from "./schema";

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

const MIGRATIONS = { migrationsFolder: "db/migrations" };

/** Online: Supabase. Tables are updated on purpose with `npm run migrate`, never by a visitor's request. */
async function connectOnline(url: string): Promise<Db> {
  const { default: postgres } = await import("postgres");
  const { drizzle } = await import("drizzle-orm/postgres-js");
  // Supabase's connection pooler does not support prepared statements.
  return drizzle(postgres(url, { prepare: false }), { schema }) as unknown as Db;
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
const store = globalThis as typeof globalThis & { bohoDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  store.bohoDb ??= (url ? connectOnline(url) : connectLocal(process.env.LOCAL_DB_DIR ?? ".data/db")).catch((error) => {
    store.bohoDb = undefined; // Let the next request try again.
    throw error;
  });
  return store.bohoDb;
}
