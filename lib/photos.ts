import sharp from "sharp";

const MAX_SIDE = 2000;
const PHOTO_TYPES = new Set(["jpeg", "png", "webp", "gif", "heif"]);

export class UnreadablePhotoError extends Error {
  constructor() {
    super("That file isn't a photo we can read");
  }
}

/** Upright, at most 2000 px on the longest side, WebP. Leaving metadata out also removes where it was taken. */
export async function processPhoto(file: Buffer): Promise<{ data: Buffer; width: number; height: number }> {
  try {
    const { format } = await sharp(file).metadata();
    if (!PHOTO_TYPES.has(format)) throw new UnreadablePhotoError();
    const { data, info } = await sharp(file)
      .autoOrient()
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
    return { data, width: info.width, height: info.height };
  } catch {
    throw new UnreadablePhotoError();
  }
}
