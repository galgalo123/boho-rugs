import type { Metadata } from "next";
import { cookies } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckoutForm } from "@/components/PayForms";
import { SizeText } from "@/components/Units";
import { HOLD_MINUTES } from "@/lib/order-rules";
import { canPayHere, publicRug, rugHolds } from "@/lib/public";
import { formatKes } from "@/lib/size";
import { storage } from "@/lib/storage";
import { ORDER_COOKIE } from "@/lib/visitor";

export const metadata: Metadata = { title: "Buy a rug", robots: { index: false } };

// Waits for the current details, as the layout above explains.
export const instant = false;

export default async function BuyPage({ params }: PageProps<"/rugs/[slug]/buy">) {
  const rug = await publicRug((await params).slug);
  if (!rug) notFound();
  const hold = (await rugHolds()).get(rug.id);
  if (hold && (await cookies()).get(ORDER_COOKIE)?.value === hold) redirect(`/order/${hold}`);
  // The rug's own page explains why it cannot be bought right now.
  if (!canPayHere() || rug.status !== "for_sale" || rug.priceKes === null) redirect(`/rugs/${rug.slug}`);
  const cover = rug.photos[0];

  return (
    <div className="wrap grid gap-10 pb-24 pt-8 md:grid-cols-12 md:gap-12 md:pt-14">
      <div className="md:col-span-5">
        <h1 className={`wrap-anywhere ${rug.name.length > 24 ? "text-4xl" : "text-5xl md:text-7xl"}`}>Buy {rug.name}</h1>
        <div className="mt-6 flex items-start gap-5 md:block">
          {cover && (
            <div className="relative aspect-[4/5] w-28 shrink-0 overflow-hidden bg-mist md:w-64">
              <Image src={storage.url(cover.key)} alt={`${rug.name} rug`} fill sizes="(min-width: 768px) 256px, 112px" loading="eager" className="object-cover" />
            </div>
          )}
          <div className="md:mt-5">
            <p className="text-3xl font-bold">{formatKes(rug.priceKes)}</p>
            <p className="mt-1 text-lg">
              <SizeText {...rug} />
            </p>
            <Link href={`/rugs/${rug.slug}`} className="mt-1 inline-flex min-h-11 items-center font-bold text-blue underline underline-offset-4">
              Back to the rug
            </Link>
          </div>
        </div>
      </div>
      <div className="md:col-span-7">
        <CheckoutForm rugId={rug.id} priceKes={rug.priceKes} />
        <ul className="mt-8 list-disc space-y-2 pl-6 marker:text-yarn">
          <li>We hold the rug for {HOLD_MINUTES} minutes while you pay.</li>
          <li>This pays for the rug. We agree the delivery fee with you on WhatsApp, and you pay it before we send the rug.</li>
          <li>We use your details only for this order.</li>
        </ul>
      </div>
    </div>
  );
}
