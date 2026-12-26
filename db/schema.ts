import { sql } from "drizzle-orm";
import { boolean, check, doublePrecision, index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const SHAPES = ["rectangle", "round", "runner", "irregular"] as const;
export const STATUSES = ["for_sale", "reserved", "past_work", "hidden"] as const;

// Row-level security is on for every table with no policies, so Supabase's public API can read nothing.
// The site connects as the database owner, which is not affected.

export const rugs = pgTable(
  "rugs",
  {
    id: uuid().primaryKey().defaultRandom(),
    slug: text().notNull().unique(),
    name: text().notNull(),
    description: text().notNull().default(""),
    priceKes: integer("price_kes"),
    lengthCm: doublePrecision("length_cm").notNull(),
    widthCm: doublePrecision("width_cm").notNull(),
    shape: text({ enum: SHAPES }).notNull(),
    status: text({ enum: STATUSES }).notNull(),
    featured: boolean().notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("rugs_price_positive", sql`${t.priceKes} > 0`),
    check("rugs_size_positive", sql`${t.lengthCm} > 0 and ${t.widthCm} > 0`),
    check("rugs_shape_known", sql`${t.shape} in ('rectangle', 'round', 'runner', 'irregular')`),
    check("rugs_status_known", sql`${t.status} in ('for_sale', 'reserved', 'past_work', 'hidden')`),
  ],
).enableRLS();

export const photos = pgTable(
  "photos",
  {
    id: uuid().primaryKey().defaultRandom(),
    rugId: uuid("rug_id")
      .notNull()
      .references(() => rugs.id, { onDelete: "cascade" }),
    key: text().notNull(),
    width: integer().notNull(),
    height: integer().notNull(),
    position: integer().notNull(),
  },
  (t) => [index("photos_rug_position").on(t.rugId, t.position)],
).enableRLS();

// settings and owner each hold a single row.
export const settings = pgTable(
  "settings",
  {
    id: integer().primaryKey().default(1),
    whatsappNumber: text("whatsapp_number").notNull(),
    about: text().notNull(),
    care: text().notNull(),
    faq: text().notNull(),
    policies: text().notNull(),
  },
  (t) => [check("settings_one_row", sql`${t.id} = 1`)],
).enableRLS();

export const owner = pgTable(
  "owner",
  {
    id: integer().primaryKey().default(1),
    passwordHash: text("password_hash").notNull(),
  },
  (t) => [check("owner_one_row", sql`${t.id} = 1`)],
).enableRLS();

export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: uuid().primaryKey().defaultRandom(),
    address: text().notNull(),
    at: timestamp({ withTimezone: true }).notNull(),
  },
  (t) => [index("login_attempts_address_at").on(t.address, t.at)],
).enableRLS();
