import Link from "next/link";

export default function RugNotFound() {
  return (
    <>
      <h1 className="text-4xl md:text-5xl">That rug isn’t here</h1>
      <p className="mt-4">It may have been deleted.</p>
      <Link href="/admin" className="btn mt-8 bg-blue text-paper hover:bg-blue-deep">
        See your rugs
      </Link>
    </>
  );
}
