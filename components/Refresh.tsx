"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Looks for news every few seconds while the page is open in front of someone. */
export function Refresh({ seconds }: { seconds: number }) {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) router.refresh();
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [router, seconds]);
  return null;
}
