import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { STATUSES } from "@/db/schema";
import { requireOwner } from "@/lib/auth";
import { STATUS_LABELS } from "@/lib/forms";
import { heldRugs } from "@/lib/orders";
import { listAll } from "@/lib/rugs";
import { formatKes, formatSize } from "@/lib/size";
import { storage } from "@/lib/storage";
import { sellRug, undoSale } from "../rug-actions";

export const metadata: Metadata = { title: "Your rugs" };

const EMPTY = {
  for_sale: "Nothing is for sale right now. Add a rug to fill your shop.",
  reserved: "No rugs are being held for anyone.",
  past_work: "Rugs you mark as sold will show here.",
  hidden: "No rugs are hidden from customers.",
};

export default async function RugsPage({ searchParams }: PageProps<"/admin">) {
  await requireOwner();
  const query = await searchParams;
  const status = STATUSES.find((s) => s === query.show) ?? "for_sale";
  const [all, held] = await Promise.all([listAll(), heldRugs()]);
  const rugs = all.filter((rug) => rug.status === status);
  const sold = all.find((rug) => rug.id === query.sold && rug.status === "past_work");

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl md:text-5xl">Your rugs</h1>
        <Link href="/admin/rugs/new" className="btn bg-blue text-paper hover:bg-blue-deep">
          Add a rug
        </Link>
      </div>

      {sold && (
        <div className="mt-6 flex items-center justify-between gap-4 rounded-xl bg-mist py-2 pl-4 pr-2">
          <p role="status">
            <b>{sold.name}</b> moved to Past work.
          </p>
          <form action={undoSale.bind(null, sold.id, status)}>
            <button type="submit" className="min-h-11 cursor-pointer rounded-lg px-4 font-bold text-blue underline underline-offset-4">
              Undo
            </button>
          </form>
        </div>
      )}
      {typeof query.deleted === "string" && (
        <p role="status" className="mt-6 rounded-xl bg-mist p-4">
          <b>{query.deleted}</b> was deleted.
        </p>
      )}

      <nav aria-label="Show" className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STATUSES.map((s) => (
          <Link
            key={s}
            href={`/admin?show=${s}`}
            aria-current={s === status ? "page" : undefined}
            className="flex min-h-11 items-center justify-between rounded-lg border-2 border-rule px-3 font-semibold hover:border-ink aria-[current]:border-ink aria-[current]:bg-ink aria-[current]:text-paper"
          >
            {STATUS_LABELS[s]} <span>{all.filter((rug) => rug.status === s).length}</span>
          </Link>
        ))}
      </nav>

      {rugs.length === 0 && <p className="py-12 text-soft">{EMPTY[status]}</p>}
      <ul className="mt-4 divide-y divide-rule">
        {rugs.map((rug) => (
          <li key={rug.id} className="relative flex gap-4 py-4">
            <div className="relative aspect-[4/5] w-20 shrink-0 self-start overflow-hidden bg-mist">
              {rug.photos[0] ? (
                <Image src={storage.url(rug.photos[0].key)} alt="" fill sizes="80px" className="object-cover" />
              ) : (
                <span className="absolute inset-0 grid place-items-center text-center text-sm text-soft">No photo</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="break-words text-xl">
                <Link href={`/admin/rugs/${rug.id}`} className="after:absolute after:inset-0 hover:text-blue">
                  {rug.name}
                </Link>
              </h2>
              <p className="mt-1 text-soft">{formatSize(rug.lengthCm, rug.widthCm, rug.shape, "ft")}</p>
              <p className="font-bold">{formatKes(rug.priceKes)}</p>
              {held.has(rug.id) && <p className="mt-1 border-l-4 border-yarn pl-2 font-semibold">Someone is paying for it now</p>}
            </div>
            {(rug.status === "for_sale" || rug.status === "reserved") && (
              <form action={sellRug.bind(null, rug.id)} className="relative self-center">
                <button type="submit" className="min-h-11 cursor-pointer rounded-lg border-2 border-ink px-3 font-bold hover:bg-ink hover:text-paper">
                  Mark <span className="sr-only">{rug.name} </span>as sold
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
