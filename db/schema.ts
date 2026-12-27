import { sql } from "drizzle-orm";
import { boolean, check, doublePrecision, index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const SHAPES = ["rectangle", "round", "runner", "irregular"] as const;
export const STATUSES = ["for_sale", "reserved", "past_work", "hidden"] as const;
export const ORDER_KINDS = ["shop", "custom"] as const;
/** "waiting" is for the first payment: the full price of a shop rug, or the deposit of a custom one. */
export const STAGES = ["waiting", "paid", "packed", "sent", "delivered", "cancelled"] as const;
export const PAYMENT_KINDS = ["full", "deposit", "balance", "delivery"] as const;
export const PAYMENT_STATES = ["waiting", "paid", "failed"] as const;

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

export const orders = pgTable(
  "orders",
  {
    id: uuid().primaryKey().defaultRandom(),
    /** What people call the order, as in BR-1001. */
    number: integer().notNull().generatedAlwaysAsIdentity({ startWith: 1001 }),
    /** The secret part of the customer's private link. */
    token: text().notNull().unique(),
    kind: text({ enum: ORDER_KINDS }).notNull(),
    stage: text({ enum: STAGES }).notNull().default("waiting"),
    /** Only for a rug from the shop. The title keeps its name if the rug is deleted later. */
    rugId: uuid("rug_id").references(() => rugs.id, { onDelete: "set null" }),
    title: text().notNull(),
    customerName: text("customer_name").notNull(),
    customerPhone: text("customer_phone").notNull(),
    area: text().notNull(),
    priceKes: integer("price_kes").notNull(),
    /** Nothing for a rug from the shop, which is paid for in full. */
    depositKes: integer("deposit_kes"),
    /** Empty until the owner has agreed it with the customer. */
    deliveryKes: integer("delivery_kes"),
    /** Nobody else can buy the rug before this time. */
    heldUntil: timestamp("held_until", { withTimezone: true }),
    /** Where the checkout came from, to stop one visitor holding every rug. */
    address: text(),
    /** Something about the money that only the owner can put right. */
    problem: text(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("orders_rug").on(t.rugId),
    check("orders_kind_known", sql`${t.kind} in ('shop', 'custom')`),
    check("orders_stage_known", sql`${t.stage} in ('waiting', 'paid', 'packed', 'sent', 'delivered', 'cancelled')`),
    check("orders_money", sql`${t.priceKes} > 0 and ${t.deliveryKes} >= 0 and ${t.depositKes} > 0 and ${t.depositKes} <= ${t.priceKes}`),
  ],
).enableRLS();

export const payments = pgTable(
  "payments",
  {
    id: uuid().primaryKey().defaultRandom(),
    orderId: uuid("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    kind: text({ enum: PAYMENT_KINDS }).notNull(),
    amountKes: integer("amount_kes").notNull(),
    phone: text().notNull(),
    state: text({ enum: PAYMENT_STATES }).notNull().default("waiting"),
    /** Who carried the money, and what they call this payment. */
    provider: text().notNull(),
    providerRef: text("provider_ref"),
    receipt: text(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
  },
  (t) => [
    index("payments_order").on(t.orderId, t.createdAt),
    index("payments_phone").on(t.phone, t.createdAt),
    check("payments_amount_positive", sql`${t.amountKes} > 0`),
    check("payments_state_known", sql`${t.state} in ('waiting', 'paid', 'failed')`),
  ],
).enableRLS();
