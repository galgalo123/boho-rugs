"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { yarnPath, type Side, type Stop } from "@/lib/yarn-path";
import { YarnFromLogo } from "./Yarn";

/**
 * The red thread from the logo to the end of the page, unrolled by a ball of yarn as you scroll.
 * Anything inside with `data-thread` is a stop, and its value says how the thread passes it.
 */
export function YarnTrail({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const thread = useRef<SVGPathElement>(null);
  const ball = useRef<SVGGElement>(null);

  useEffect(() => {
    const [root, path, yarn] = [box.current!, thread.current!, ball.current!];
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let total = 0;
    let shown = 0;
    let radius = 10;
    let reach: { length: number; y: number }[] = [];
    let frame = 0;
    let last = 0;

    const lay = () => {
      const page = root.getBoundingClientRect();
      if (!page.width) return;
      const wrap = root.querySelector(".wrap")!;
      const inside = wrap.getBoundingClientRect();
      const pad = parseFloat(getComputedStyle(wrap).paddingLeft);
      const phone = innerWidth < 768;
      const stops = [...root.querySelectorAll<HTMLElement>("[data-thread]")]
        .flatMap((el): Stop[] => {
          const r = el.getBoundingClientRect();
          if (el.dataset.thread === "rows" || el.dataset.thread === "line") return rowsOf(el, page);
          return [{ side: el.dataset.thread as Side, left: r.left - page.left, right: r.right - page.left, top: r.top - page.top, bottom: r.bottom - page.top }];
        })
        .filter((s) => s.bottom > s.top);
      const left = inside.left - page.left;
      path.setAttribute("d", yarnPath([left + (phone ? 96.5 : 116.5), 0], stops, { width: page.width, left: left + pad, right: left + inside.width - pad, phone }));
      total = path.getTotalLength();
      radius = phone ? 9 : 19;
      reach = [];
      let deepest = 0;
      for (let length = 0; length <= total; length += 20) {
        deepest = Math.max(deepest, path.getPointAtLength(length).y);
        reach.push({ length, y: deepest });
      }
    };

    /** How much thread is out when the page is scrolled to here. */
    const wanted = () => {
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      if (still.matches || bottom) return total;
      const y = innerHeight * 0.66 - root.getBoundingClientRect().top;
      return reach.findLast((r) => r.y <= y)?.length ?? 0;
    };

    const draw = () => {
      path.style.strokeDasharray = `${shown} ${total + 10}`;
      const p = path.getPointAtLength(shown);
      yarn.setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${((shown / radius) * 57.3) % 360}) scale(${radius / 20})`);
      root.dataset.laid = "";
    };

    const step = (now: number) => {
      const goal = wanted();
      const passed = Math.max(0, Math.min(50, now - last));
      last = now;
      shown = still.matches ? goal : shown + (goal - shown) * (1 - Math.exp(-passed / 190));
      if (Math.abs(goal - shown) < 0.5) shown = goal;
      draw();
      frame = shown === goal ? 0 : requestAnimationFrame(step);
    };
    const wake = () => {
      // A scroll can come before the thread has been laid out.
      if (frame || !total) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };

    // Opening an answer, turning the phone or a late font all move the content.
    const resized = new ResizeObserver(() => {
      lay();
      shown = Math.min(shown, total);
      wake();
    });
    resized.observe(root);
    for (const el of root.querySelectorAll("[data-thread]")) resized.observe(el);
    addEventListener("scroll", wake, { passive: true });
    still.addEventListener("change", wake);
    return () => {
      resized.disconnect();
      removeEventListener("scroll", wake);
      still.removeEventListener("change", wake);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={box} className="group/trail relative">
      <div className="wrap absolute inset-x-0 top-0">
        <YarnFromLogo />
      </div>
      <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full overflow-visible opacity-0 group-data-laid/trail:opacity-100">
        <path ref={thread} data-trail fill="none" stroke="var(--color-yarn)" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" className="max-md:[stroke-width:6px]" />
        <g ref={ball}>
          <YarnBall />
        </g>
      </svg>
      {children}
    </div>
  );
}

/** A grid is passed row by row: down alternate sides, or as a washing line its things hang from. */
function rowsOf(grid: HTMLElement, page: DOMRect): Stop[] {
  const rows: DOMRect[][] = [];
  for (const child of grid.children) {
    const r = child.getBoundingClientRect();
    const row = rows.at(-1);
    if (row && Math.abs(row[0].top - r.top) < 4) row.push(r);
    else rows.push([r]);
  }
  return rows.map((row, i) => ({
    side: grid.dataset.thread === "line" ? "line" : i % 2 ? "edge-right" : "edge-left",
    left: Math.min(...row.map((r) => r.left)) - page.left,
    right: Math.max(...row.map((r) => r.right)) - page.left,
    top: row[0].top - page.top,
    bottom: Math.max(...row.map((r) => r.bottom)) - page.top,
    pegs: row.map((r) => r.left + r.width / 2 - page.left),
  }));
}

/** A ball of the red yarn, 20 from middle to edge. */
function YarnBall() {
  return (
    <>
      <circle r="20" fill="var(--color-yarn)" />
      <path d="M-17 -9C-6 -16 8 -14 18 -5M-19 0C-8 -8 8 -6 19 4M-17 9C-8 1 6 3 14 13M-8 -18C-14 -4 -12 10 -3 19M2 -19C-3 -6 -2 8 7 18" fill="none" stroke="#9f0d16" strokeWidth="2" strokeLinecap="round" />
    </>
  );
}
