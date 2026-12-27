import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

export interface PhotoStorage {
  put(key: string, data: Buffer): Promise<void>;
  remove(key: string): Promise<void>;
  url(key: string): string;
}

// Letters, digits and dashes between slashes, ending in .webp. This leaves no way to write "..".
const KEY = /^[a-z0-9-]+(\/[a-z0-9-]+)*\.webp$/;

function localPath(key: string): string {
  if (!KEY.test(key)) throw new Error("Bad photo name");
  return join(/* turbopackIgnore: true */ process.cwd(), process.env.LOCAL_PHOTO_DIR ?? ".data/photos", key);
}

export const localStorage = {
  async put(key, data) {
    const path = localPath(key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, data);
  },
  async remove(key) {
    await rm(localPath(key), { force: true });
  },
  url: (key) => `/media/${key}`,
  /** Gives null for anything that is not a saved photo. */
  async read(key: string): Promise<Buffer | null> {
    if (!KEY.test(key)) return null;
    return readFile(localPath(key)).catch(() => null);
  },
} satisfies PhotoStorage & { read(key: string): Promise<Buffer | null> };

export function supabaseStorage(baseUrl: string, serviceKey: string): PhotoStorage {
  const objects = `${baseUrl}/storage/v1/object`;
  // Only Supabase's older keys, which start with "eyJ", may also be sent as a bearer.
  const access = { apikey: serviceKey, ...(serviceKey.startsWith("eyJ") && { authorization: `Bearer ${serviceKey}` }) };
  const send = async (url: string, method: string, type: string, body: BodyInit, problem: string) => {
    const response = await fetch(url, { method, body, headers: { ...access, "content-type": type } });
    if (!response.ok) throw new Error(`${problem} (${response.status}).`);
  };
  return {
    put: (key, data) => send(`${objects}/photos/${key}`, "POST", "image/webp", new Uint8Array(data), "The photo could not be saved online"),
    remove: (key) => send(`${objects}/photos`, "DELETE", "application/json", JSON.stringify({ prefixes: [key] }), "The photo could not be removed online"),
    url: (key) => `${objects}/public/photos/${key}`,
  };
}

function current(): PhotoStorage {
  const { DATABASE_URL, SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;
  if (!DATABASE_URL !== !SUPABASE_URL) throw new Error("Set both DATABASE_URL and SUPABASE_URL, or neither. Otherwise rugs and their photos would be kept in different places.");
  if (!SUPABASE_URL) return localStorage;
  if (!SUPABASE_SERVICE_KEY) throw new Error("SUPABASE_SERVICE_KEY is missing.");
  return supabaseStorage(SUPABASE_URL, SUPABASE_SERVICE_KEY);
}

/** Sample photos, and those in the look-only copy, ship with the website itself. */
const isSample = (key: string) => key.startsWith("samples/") || key.startsWith("look-only/");

export const storage: PhotoStorage = {
  put: async (key, data) => current().put(key, data),
  remove: async (key) => (isSample(key) ? undefined : current().remove(key)),
  url: (key) => (isSample(key) ? `/${key}` : current().url(key)),
};
