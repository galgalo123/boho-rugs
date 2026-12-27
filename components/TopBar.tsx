"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Small shakes of a finger or a page that settles are not a change of direction. */
const TURN = 6;

/**
 * The bar at the top of every page. It scrolls away as you read down, and comes back with the first small scroll up,
 * wherever you are. The styles are under "The top bar" in globals.css:
 * no `data-bar` is the bar in its own place at the top, "away" is waiting out of sight, "in" and "out" slide.
 */
export function TopBar({ className, joinsAt = 0, children }: { className: string; /** How near the top it settles back into its own place. */ joinsAt?: number; children: ReactNode }) {
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = bar.current!;
    const own = el.offsetHeight;
    // A phone can bounce past either end of the page. That is not scrolling.
    const place = () => Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight));
    let turned = place();

    const move = () => {
      const now = place();
      const state = el.dataset.bar;
      if (now <= joinsAt) {
        delete el.dataset.bar;
        turned = now;
      } else if (!state) {
        if (now > own) el.dataset.bar = "away";
        turned = now;
      } else if (state === "in") {
        turned = Math.min(turned, now);
        if (now - turned > TURN) {
          el.dataset.bar = "out";
          turned = now;
        }
      } else {
        turned = Math.max(turned, now);
        if (turned - now > TURN) {
          el.dataset.bar = "in";
          turned = now;
        }
      }
    };
    move();
    addEventListener("scroll", move, { passive: true });
    return () => removeEventListener("scroll", move);
  }, [joinsAt]);

  return (
    <header ref={bar} className={`top-bar ${className}`}>
      {children}
    </header>
  );
}
