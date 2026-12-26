import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PhotoGallery } from "@/components/PhotoGallery";
import { RugCard } from "@/components/RugCard";
import { RugInRoom } from "@/components/RugInRoom";
import { SizeText, UnitSwitch } from "@/components/Units";
import { photo, sampleRugs, shopRugs } from "@/db/sample-rugs";
import { formatKes, formatSize } from "@/lib/size";
import { whatsappLink } from "@/lib/whatsapp";

// The owner's business number. It moves to Settings with the admin pages.
const WHATSAPP_NUMBER = "+254 110 671 507";

// Every rug page is built ahead of time, so there is no loading state to show.
export const instant = false;

export const generateStaticParams = () => sampleRugs.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/rugs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return { title: sampleRugs.find((r) => r.slug === slug)?.name };
}

export default async function RugPage({ params }: PageProps<"/rugs/[slug]">) {
  const { slug } = await params;
  const rug = sampleRugs.find((r) => r.slug === slug);
  if (!rug) notFound();

  const size = formatSize(rug.lengthCm, rug.widthCm, rug.shape, "ft");
  const forSale = rug.status === "for_sale";
  const message = forSale ? `Hi Boho Rugs, I’d like to order ${rug.name} (${size}, ${formatKes(rug.priceKes)}).` : `Hi Boho Rugs, I’d like something like ${rug.name} (${size}).`;
  const others = shopRugs.filter((r) => r.slug !== rug.slug).slice(0, 3);

  return (
    <div className="wrap pb-24 pt-6 md:pt-10">
      <div className="grid gap-8 md:grid-cols-12 md:gap-12">
        <div className="md:col-span-7">
          <PhotoGallery
            photos={[
              { src: photo(rug.slug, 1), alt: `${rug.name} rug seen from above` },
              { src: photo(rug.slug, 2), alt: `Close-up of the pile on ${rug.name}` },
              { src: photo(rug.slug, 3), alt: `${rug.name} on the floor in front of a sofa` },
            ]}
          />
        </div>
        <div className="md:col-span-5">
          <div className="md:sticky md:top-8">
            <h1 className="text-6xl lg:text-7xl">{rug.name}</h1>
            <p className="mt-4 text-3xl font-bold">{rug.status === "past_work" ? "Sold" : formatKes(rug.priceKes)}</p>
            <p className="mt-5 max-w-prose text-lg">{rug.description}</p>
            <div className="mt-7 flex items-center justify-between gap-4 border-y-2 border-ink py-4">
              <p className="whitespace-nowrap text-lg font-bold lg:text-xl">
                <SizeText {...rug} />
              </p>
              <UnitSwitch />
            </div>
            {rug.status === "reserved" && <p className="mt-6 text-lg font-bold">Someone has reserved this rug. We can make you something like it.</p>}
            <a href={whatsappLink(WHATSAPP_NUMBER, message)} target="_blank" rel="noreferrer" className="btn mt-6 w-full bg-blue text-lg text-paper hover:bg-blue-deep">
              {forSale ? "Order on WhatsApp" : "Request something like this"}
            </a>
            {forSale && <p className="mt-3 text-soft">We’ll confirm delivery and payment with you in the chat.</p>}
            <div className="mt-8 flex items-center gap-5">
              <RugInRoom {...rug} className="w-36 shrink-0" />
              <p>
                Drawn to scale in a 12 × 12 ft bedroom.{" "}
                <Link href="/size-guide" className="font-bold text-blue underline underline-offset-4">
                  See it in your room
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
      <section className="mt-24" aria-labelledby="more">
        <h2 id="more" className="text-4xl md:text-6xl">
          More rugs
        </h2>
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-8">
          {others.map((r, i) => (
            <div key={r.slug} className={i === 2 ? "max-md:hidden" : ""}>
              <RugCard rug={r} sizes="(min-width: 768px) 30vw, 50vw" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
