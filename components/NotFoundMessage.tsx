import Link from "next/link";

export function NotFoundMessage() {
  return (
    <div className="wrap py-20">
      <h1 className="text-5xl md:text-7xl">We can’t find that page</h1>
      <p className="mt-6 max-w-prose text-lg">The link may be old or mistyped. The rugs are still here.</p>
      <Link href="/shop" className="btn mt-8 bg-blue text-paper hover:bg-blue-deep">
        Shop available rugs
      </Link>
    </div>
  );
}
