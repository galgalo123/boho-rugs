import Link from "next/link";

/** The way on to a custom rug. Inside a YarnTrail, the thread ends beside the button. */
export function CustomInvite({ title }: { title: string }) {
  return (
    <div className="mt-20 flex flex-col items-center gap-8 bg-ink px-5 py-14 text-center text-paper md:mt-28 md:py-20">
      <p data-thread="edge-right" className="max-w-[18ch] text-balance font-display text-4xl font-extrabold leading-none tracking-tight md:text-6xl">
        {title}
      </p>
      <Link data-thread="end" href="/custom-order" className="btn bg-paper text-ink hover:bg-blue hover:text-paper">
        Request a custom rug
      </Link>
    </div>
  );
}
