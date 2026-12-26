import { randomBytes } from "node:crypto";

/** A new throwaway password on every run. Never the owner's. */
export const TEST_PASSWORD = randomBytes(12).toString("base64url");
