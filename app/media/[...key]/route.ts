import { localStorage } from "@/lib/storage";

/** Shows photos saved on this computer. Online, photos come straight from Supabase. */
export async function GET(_request: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const photo = await localStorage.read((await params).key.join("/"));
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(photo), {
    headers: { "content-type": "image/webp", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" },
  });
}
