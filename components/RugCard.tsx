import Image from "next/image";
import Link from "next/link";
import type { Rug } from "@/lib/rugs";
import { formatKes } from "@/lib/size";
import { storage } from "@/lib/storage";
import { NoPhoto } from "./NoPhoto";
import { RugInRoom } from "./RugInRoom";
import { SizeText } from "./Units";

export function RugCard({ rug, sizes, eager = false, heading: Heading = "h3" }: { rug: Rug; sizes: string; eager?: boolean; heading?: "h2" | "h3" }) {
  const [cover, ...rest] = rug.photos;
  const last = rest.at(-1);
  return (
    <article className="group relative">
      <div className="relative aspect-[4/5] overflow-hidden bg-mist">
        {cover ? <Image src={storage.url(cover.key)} alt={`${rug.name} rug`} fill sizes={sizes} loading={eager ? "eager" : "lazy"} className="object-cover" /> : <NoPhoto />}
        {last && <Image src={storage.url(last.key)} alt="" fill sizes={sizes} className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 max-md:hidden" />}
        {rug.status === "reserved" && <p className="absolute left-0 top-4 bg-yarn px-3 py-1 text-xl font-extrabold text-paper">Reserved</p>}
      </div>
      <div className="mt-3 flex items-start justify-between gap-2 md:gap-3">
        <div className="min-w-0">
          <Heading className="text-2xl wrap-anywhere">
            <Link href={`/rugs/${rug.slug}`} className="after:absolute after:inset-0 group-hover:text-blue">
              {rug.name}
            </Link>
          </Heading>
          <p className="mt-1 whitespace-nowrap text-soft max-md:text-[0.95rem]">
            <SizeText {...rug} />
          </p>
          {rug.status !== "past_work" && <p className="font-bold">{formatKes(rug.priceKes)}</p>}
        </div>
        <RugInRoom {...rug} bed={false} className="mt-1 size-9 shrink-0 md:size-11" />
      </div>
    </article>
  );
}
