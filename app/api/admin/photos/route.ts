import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { isValidSession, SESSION_COOKIE } from "@/lib/auth";
import { processPhoto, UnreadablePhotoError } from "@/lib/photos";
import { addPhoto, isId, rugExists } from "@/lib/rugs";
import { storage } from "@/lib/storage";

const MAX_BYTES = 15 * 1024 * 1024;
const problem = (status: number, error: string) => Response.json({ error }, { status });

/** Takes one photo per request, so a dropped connection loses at most one. */
export async function POST(request: NextRequest) {
  if (!(await isValidSession(request.cookies.get(SESSION_COOKIE)?.value))) return problem(401, "Please sign in again");

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return problem(400, "Choose a photo to upload");
  if (file.size > MAX_BYTES) return problem(413, "That photo is too big. The most is 15 MB");
  const rugId = String(form?.get("rugId"));
  if (!(await rugExists(rugId))) return problem(404, "That rug no longer exists");

  const uploadId = String(form?.get("uploadId") ?? "");
  if (uploadId && !isId(uploadId)) return problem(400, "That upload could not be read");

  try {
    const { data, width, height } = await processPhoto(Buffer.from(await file.arrayBuffer()));
    const key = `rugs/${rugId}/${randomUUID()}.webp`;
    await storage.put(key, data);
    try {
      const photo = await addPhoto(rugId, { id: uploadId || undefined, key, width, height });
      if (photo.key !== key) await storage.remove(key).catch(console.error); // Sent before, but the reply was lost.
      return Response.json({ ...photo, url: storage.url(photo.key) }, { status: 201 });
    } catch (error) {
      await storage.remove(key); // Do not leave a file behind that no rug uses.
      throw error;
    }
  } catch (error) {
    if (error instanceof UnreadablePhotoError) return problem(415, error.message);
    console.error(error);
    return problem(500, "The photo could not be saved. Try again");
  }
}
