import Link from "next/link";

export function CustomInvite({ title }: { title: string }) {
  return (
    <div className="mt-20 flex flex-col items-start gap-6 bg-ink p-8 text-paper md:flex-row md:items-center md:justify-between md:p-12">
      <p className="max-w-[22ch] text-balance font-display text-3xl font-extrabold leading-none tracking-tight md:text-5xl">{title}</p>
      <Link href="/custom-order" className="btn bg-paper text-ink hover:bg-blue hover:text-paper">
        Request a custom rug
      </Link>
    </div>
  );
}
