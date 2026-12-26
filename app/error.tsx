"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div role="alert" className="wrap py-20">
      <h1 className="text-5xl md:text-7xl">That didn’t load</h1>
      <p className="mt-6 max-w-prose text-lg">Check your connection, then try again.</p>
      <button type="button" onClick={() => retry()} className="btn mt-8 cursor-pointer bg-blue text-paper hover:bg-blue-deep">
        Try again
      </button>
    </div>
  );
}
