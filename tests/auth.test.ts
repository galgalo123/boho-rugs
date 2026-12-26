import { beforeEach, describe, expect, test, vi } from "vitest";
import { getDb } from "@/db/client";
import { loginAttempts, owner } from "@/db/schema";
import { attemptLogin, createSession, hashPassword, isValidSession, savePassword, verifyPassword } from "@/lib/auth";
import { visitorAddress } from "@/lib/visitor";
import { TEST_PASSWORD } from "./fixtures/password";

beforeEach(async () => {
  vi.useRealTimers();
  const db = await getDb();
  await db.delete(owner);
  await db.delete(loginAttempts);
});

describe("passwords", () => {
  test("only the right one is accepted", async () => {
    const hash = await hashPassword(TEST_PASSWORD);
    expect(await verifyPassword(TEST_PASSWORD, hash)).toBe(true);
    expect(await verifyPassword(`${TEST_PASSWORD}x`, hash)).toBe(false);
  });

  test("are never stored as typed, and the same one is stored differently each time", async () => {
    const [a, b] = [await hashPassword(TEST_PASSWORD), await hashPassword(TEST_PASSWORD)];
    expect(a).not.toContain(TEST_PASSWORD);
    expect(a).not.toBe(b);
  });

  test("a damaged stored password lets nobody in", async () => {
    for (const bad of ["", "x", "aa:", ":"]) expect(await verifyPassword("", bad)).toBe(false);
  });

  test("must be at least 10 characters", async () => {
    await expect(savePassword("short")).rejects.toThrow("Use at least 10 characters.");
  });
});

describe("signing in", () => {
  const wrong = (address = "phone") => attemptLogin("wrong", address);

  test("says so when no password has been chosen", async () => {
    expect(await attemptLogin(TEST_PASSWORD, "phone")).toBe("no-password");
  });

  test("works with the chosen password", async () => {
    await savePassword(TEST_PASSWORD);
    expect(await wrong()).toBe("wrong");
    expect(await attemptLogin(TEST_PASSWORD, "phone")).toBe("ok");
  });

  test("five wrong tries block the next one, even with the right password", async () => {
    await savePassword(TEST_PASSWORD);
    for (let i = 0; i < 5; i++) expect(await wrong()).toBe("wrong");
    expect(await attemptLogin(TEST_PASSWORD, "phone")).toBe("blocked");
  });

  test("many wrong tries from ever-changing addresses are stopped too", async () => {
    await savePassword(TEST_PASSWORD);
    const db = await getDb();
    await db.insert(loginAttempts).values(Array.from({ length: 100 }, (_, i) => ({ address: `stranger-${i}`, at: new Date() })));
    expect(await attemptLogin(TEST_PASSWORD, "someone-new")).toBe("blocked");
  });

  test("tries sent all at once cannot get around the limit", async () => {
    await savePassword(TEST_PASSWORD);
    const results = await Promise.all(Array.from({ length: 12 }, () => wrong()));
    expect(results.filter((r) => r === "wrong")).toHaveLength(5);
  });

  test("a stranger's wrong tries do not lock the owner out", async () => {
    await savePassword(TEST_PASSWORD);
    for (let i = 0; i < 6; i++) await wrong("stranger");
    expect(await attemptLogin(TEST_PASSWORD, "phone")).toBe("ok");
  });

  test("the block ends after 15 minutes", async () => {
    await savePassword(TEST_PASSWORD);
    for (let i = 0; i < 6; i++) await wrong();
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 15 * 60_000 + 1000 });
    expect(await attemptLogin(TEST_PASSWORD, "phone")).toBe("ok");
  });

  test("a successful sign-in clears earlier mistakes", async () => {
    await savePassword(TEST_PASSWORD);
    for (let i = 0; i < 4; i++) await wrong();
    await attemptLogin(TEST_PASSWORD, "phone");
    for (let i = 0; i < 4; i++) await wrong();
    expect(await attemptLogin(TEST_PASSWORD, "phone")).toBe("ok");
  });
});

describe("staying signed in", () => {
  test("a real session is accepted and a made-up or missing one is not", async () => {
    await savePassword(TEST_PASSWORD);
    const session = await createSession();
    expect(await isValidSession(session)).toBe(true);
    expect(await isValidSession(`${session.slice(0, -4)}AAAA`)).toBe(false);
    expect(await isValidSession("hello")).toBe(false);
    expect(await isValidSession(undefined)).toBe(false);
  });

  test("changing the password signs every device out", async () => {
    await savePassword(TEST_PASSWORD);
    const session = await createSession();
    await savePassword(`${TEST_PASSWORD}-new`);
    expect(await isValidSession(session)).toBe(false);
  });

  test("ends after 30 days", async () => {
    await savePassword(TEST_PASSWORD);
    const session = await createSession();
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 31 * 24 * 3600_000 });
    expect(await isValidSession(session)).toBe(false);
  });
});

describe("where a visitor comes from", () => {
  const sent = new Headers({ "x-forwarded-for": "made-up, 10.0.0.1", "x-host-address": "41.90.1.2" });

  test("uses the header the host vouches for, when one is chosen", () => {
    expect(visitorAddress(sent, "x-host-address")).toBe("41.90.1.2");
    expect(visitorAddress(new Headers({ "x-forwarded-for": "made-up" }), "x-host-address")).toBe("unknown");
  });

  test("otherwise uses the usual one", () => {
    expect(visitorAddress(sent, undefined)).toBe("made-up");
    expect(visitorAddress(new Headers(), undefined)).toBe("unknown");
  });
});
