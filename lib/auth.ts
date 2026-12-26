import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { eq, lte, sql } from "drizzle-orm";
import { sealData, unsealData } from "iron-session";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getDb } from "@/db/client";
import { loginAttempts, owner } from "@/db/schema";

export const SESSION_COOKIE = "boho_owner";
export const SESSION_SECONDS = 30 * 24 * 60 * 60;
const MIN_PASSWORD = 10;
const MAX_WRONG = 5;
/** From everywhere together, in case someone keeps changing address. High, so a few strangers cannot lock the owner out. */
const MAX_WRONG_TOGETHER = 100;
const LOGIN_LOCK = 1;
const WINDOW_MS = 15 * 60 * 1000;
const KEY_BYTES = 64;

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password, salt, KEY_BYTES, { N: 2 ** 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 }, (error, key) => (error ? reject(error) : resolve(key))),
  );

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const [salt, key] = hash.split(":").map((part) => Buffer.from(part, "hex"));
  if (!salt?.length || key?.length !== KEY_BYTES) return false;
  return timingSafeEqual(await derive(password, salt), key);
}

export async function savePassword(password: string): Promise<void> {
  if (password.length < MIN_PASSWORD) throw new Error(`Use at least ${MIN_PASSWORD} characters.`);
  const passwordHash = await hashPassword(password);
  const db = await getDb();
  await db.insert(owner).values({ id: 1, passwordHash }).onConflictDoUpdate({ target: owner.id, set: { passwordHash } });
}

async function savedHash(): Promise<string | null> {
  const db = await getDb();
  const [row] = await db.select().from(owner);
  return row?.passwordHash ?? null;
}

export type LoginResult = "ok" | "wrong" | "blocked" | "no-password";

/** `address` is where the attempt came from, so a stranger guessing passwords does not lock the owner out. */
export async function attemptLogin(password: string, address: string): Promise<LoginResult> {
  const hash = await savedHash();
  if (!hash) return "no-password";

  const db = await getDb();
  const now = new Date();
  const since = new Date(now.getTime() - WINDOW_MS);
  // The try is counted before the password is checked, so many tries sent at once are all counted.
  const allowed = await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${LOGIN_LOCK})`);
    await tx.delete(loginAttempts).where(lte(loginAttempts.at, since));
    const tries = await tx.$count(loginAttempts, eq(loginAttempts.address, address));
    const together = await tx.$count(loginAttempts);
    if (tries >= MAX_WRONG || together >= MAX_WRONG_TOGETHER) return false;
    await tx.insert(loginAttempts).values({ address, at: now });
    return true;
  });
  if (!allowed) return "blocked";

  if (!(await verifyPassword(password, hash))) return "wrong";
  await db.delete(loginAttempts).where(eq(loginAttempts.address, address));
  return "ok";
}

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new Error("SESSION_SECRET is missing. Run `npm run set-password`, then restart the website.");
  return value;
}

/** Ties a session to the current password, so changing the password signs every device out. */
const fingerprint = (hash: string) => createHash("sha256").update(hash).digest("hex").slice(0, 32);

export async function createSession(): Promise<string> {
  const hash = await savedHash();
  if (!hash) throw new Error("No password has been chosen yet.");
  return sealData({ owner: fingerprint(hash) }, { password: secret(), ttl: SESSION_SECONDS });
}

export async function isValidSession(session: string | undefined): Promise<boolean> {
  if (!session) return false;
  const data = await unsealData<{ owner?: string }>(session, { password: secret(), ttl: SESSION_SECONDS }).catch(() => null);
  if (!data?.owner) return false;
  const hash = await savedHash();
  return hash !== null && data.owner === fingerprint(hash);
}

/** Call first in every admin page and action. */
export async function requireOwner(): Promise<void> {
  await connection(); // Never prepare a private page before a real visit.
  const session = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!(await isValidSession(session))) redirect("/admin/login");
}
