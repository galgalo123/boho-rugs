import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NoPhoto } from "@/components/NoPhoto";
import { PhotoGallery } from "@/components/PhotoGallery";
import { RugCard } from "@/components/RugCard";
import { RugInRoom } from "@/components/RugInRoom";
import { SizeText, UnitSwitch } from "@/components/Units";
import { HOLD_MINUTES } from "@/lib/order-rules";
import { canPayHere, galleryRugs, publicRug, rugHolds, shopRugs, siteSettings, siteUrl } from "@/lib/public";
import type { Rug } from "@/lib/rugs";
import { formatKes, formatSize } from "@/lib/size";
import { storage } from "@/lib/storage";
import { ORDER_COOKIE } from "@/lib/visitor";
import { whatsappLink } from "@/lib/whatsapp";

const sizeInFeet = (rug: Rug) => formatSize(rug.lengthCm, rug.widthCm, rug.shape, "ft");

export async function generateMetadata({ params }: PageProps<"/rugs/[slug]">): Promise<Metadata> {
  const rug = await publicRug((await params).slug);
  if (!rug) return { title: "Page not found" };
  const cover = rug.photos[0];
  const description = rug.description || `${rug.name}, a hand-tufted rug, ${sizeInFeet(rug)}.`;
  return {
    metadataBase: new URL(await siteUrl()),
    title: rug.name,
    description,
    openGraph: { title: rug.name, description, ...(cover && { images: [{ url: storage.url(cover.key), width: cover.width, height: cover.height }] }) },
  };
}

function orderButton(rug: Rug, buyNow: boolean): { label: string; opening: string } {
  const size = sizeInFeet(rug);
  if (rug.status !== "for_sale") return { label: "Request something like this", opening: `I’d like something like ${rug.name} (${size}).` };
  if (rug.priceKes === null) return { label: "Ask on WhatsApp", opening: `How much is ${rug.name} (${size})?` };
  if (buyNow) return { label: "Ask on WhatsApp", opening: `I have a question about ${rug.name} (${size}, ${formatKes(rug.priceKes)}).` };
  return { label: "Order on WhatsApp", opening: `I’d like to order ${rug.name} (${size}, ${formatKes(rug.priceKes)}).` };
}

// Waits for the current details, as the layout above explains.
export const instant = false;

export default async function RugPage({ params }: PageProps<"/rugs/[slug]">) {
  const rug = await publicRug((await params).slug);
  if (!rug) notFound();

  const [shop, gallery, settings, site] = await Promise.all([shopRugs(), galleryRugs(), siteSettings(), siteUrl()]);
  const buyNow = canPayHere() && rug.status === "for_sale" && rug.priceKes !== null;
  const hold = (await rugHolds()).get(rug.id);
  const yours = hold !== undefined && (await cookies()).get(ORDER_COOKIE)?.value === hold;
  const { label, opening } = orderButton(rug, buyNow);
  const message = `Hi Boho Rugs, ${opening}\n${site}/rugs/${rug.slug}`;
  const others = [...shop, ...gallery].filter((r) => r.id !== rug.id).slice(0, 3);

  return (
    <div className="wrap pb-24 pt-6 md:pt-10">
      <div className="grid gap-8 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-7">
          {rug.photos.length > 0 ? (
            <PhotoGallery name={rug.name} photos={rug.photos.map((p, i) => ({ src: storage.url(p.key), alt: `${rug.name} rug, photo ${i + 1}` }))} />
          ) : (
            <div className="relative aspect-[4/5] bg-mist">
              <NoPhoto />
            </div>
          )}
        </div>
        <div className="md:col-span-5">
          <div className="md:sticky md:top-[calc(2rem+var(--bar))] md:transition-[top] motion-reduce:transition-none">
            <h1 className={`wrap-anywhere ${rug.name.length > 24 ? "text-4xl lg:text-5xl" : "text-6xl lg:text-7xl"}`}>{rug.name}</h1>
            <p className="mt-4 text-3xl font-bold">{rug.status === "past_work" ? "Sold" : formatKes(rug.priceKes)}</p>
            {rug.description && <p className="mt-5 max-w-prose whitespace-pre-line text-lg wrap-anywhere">{rug.description}</p>}
            <div className="mt-7 flex items-center justify-between gap-4 border-y-2 border-ink py-4">
              <p className="whitespace-nowrap text-lg font-bold lg:text-xl">
                <SizeText {...rug} />
              </p>
              <UnitSwitch />
            </div>
            {yours ? (
              <p className="mt-6 text-lg font-bold">We’re holding this rug for you while you pay.</p>
            ) : hold ? (
              <p className="mt-6 text-lg font-bold">Someone is paying for this rug right now. If they don’t finish within {HOLD_MINUTES} minutes, you can buy it here.</p>
            ) : (
              rug.status === "reserved" && <p className="mt-6 text-lg font-bold">Someone has reserved this rug. We can make you something like it.</p>
            )}
            {(buyNow || yours) && (
              <Link href={yours ? `/order/${hold}` : `/rugs/${rug.slug}/buy`} className="btn mt-6 w-full bg-blue text-lg text-paper hover:bg-blue-deep">
                {yours ? "Finish paying" : "Buy now"}
              </Link>
            )}
            <a
              href={whatsappLink(settings.whatsappNumber, message)}
              target="_blank"
              rel="noreferrer"
              className={`btn w-full text-lg ${buyNow || yours ? "mt-3 border-2 border-ink hover:bg-ink hover:text-paper" : "mt-6 bg-blue text-paper hover:bg-blue-deep"}`}
            >
              {label}
            </a>
            {rug.status === "for_sale" && <p className="mt-3 text-soft">{buyNow ? "Pay with M-Pesa. We agree the delivery fee with you afterwards." : "We’ll confirm delivery and payment with you in the chat."}</p>}
            <div className="mt-8 flex items-center gap-5">
              <RugInRoom {...rug} className="w-36 shrink-0" />
              <p>
                Drawn to scale in a 12 × 12 ft bedroom.{" "}
                <Link href={`/size-guide?${new URLSearchParams({ length: String(rug.lengthCm), width: String(rug.widthCm), shape: rug.shape })}`} className="inline-flex min-h-11 items-center font-bold text-blue underline underline-offset-4">
                  See it in your room
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
      {others.length > 0 && (
        <section className="mt-24" aria-labelledby="more">
          <h2 id="more" className="text-4xl md:text-6xl">
            More rugs
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-8">
            {others.map((r, i) => (
              <div key={r.id} className={i === 2 ? "max-md:hidden" : ""}>
                <RugCard rug={r} sizes="(min-width: 768px) 30vw, 50vw" />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
