const MAX_SIDE = 2000;
const SMALL_ENOUGH = 1_500_000;

/** Makes a photo smaller on the owner's own phone, so it uploads quickly and uses little data. */
export async function shrinkPhoto(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
    } catch {
      if (/hei[cf]/i.test(file.type + file.name)) {
        throw new Error("This is an iPhone photo this device can’t open. Upload it from the iPhone itself, or save it as a JPEG first.");
      }
      return file; // The server explains what is wrong with it.
    }

    const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
    if (scale === 1 && file.size <= SMALL_ENOUGH) return file;

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const pen = canvas.getContext("2d");
    if (!pen) return file;
    pen.fillStyle = "#ffffff"; // JPEG has no see-through parts.
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve) => canvas.toBlob((small) => resolve(small ?? file), "image/jpeg", 0.86));
  } finally {
    URL.revokeObjectURL(url);
  }
}
