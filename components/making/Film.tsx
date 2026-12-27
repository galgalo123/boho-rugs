"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { GRID, readDrawing } from "@/lib/rug-making";
import { covering, sheet, SIZE, type Artwork, type Layer, type Picture } from "./layers";

/** What a film can change besides its canvas. */
export type Set = {
  /** Moves the tool to a spot, turned by an angle, or puts it away. */
  hand: (spot: { x: number; y: number; turn?: number; yarn?: string } | null) => void;
  /** The words under the picture. With two, each sits under its own side. */
  say: (left: string, right?: string) => void;
  /** Passes how far along the film is to the CSS around it, as --at. */
  stage: HTMLElement;
};
/** Gets everything ready, and returns a function that draws any moment from 0 to 1. */
export type Script = (art: Artwork, set: Set) => (at: number, pen: CanvasRenderingContext2D) => void;

async function load(src: string) {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

const fetched = new Map<string, Promise<unknown>>();
/** Each thing is fetched once for all the films, and again only if it failed. */
function once<T>(name: string, get: () => Promise<T>): Promise<T> {
  let made = fetched.get(name) as Promise<T> | undefined;
  if (!made) {
    fetched.set(name, (made = get()));
    made.catch(() => fetched.delete(name));
  }
  return made;
}

const mockup = () =>
  once("mockup", async () => {
    const [, small] = sheet(GRID);
    small.drawImage(await load("/about/mockup.png"), 0, 0);
    return readDrawing(small.getImageData(0, 0, GRID, GRID).data);
  });
const picture = (name: Picture) =>
  once(name, async () => {
    const image = await load(`/about/${name}.webp`);
    if (name === "cloth") return covering(image);
    const [layer, pen] = sheet();
    pen.drawImage(image, 0, 0, SIZE, SIZE);
    return layer;
  });

async function artwork(names: Picture[]): Promise<Artwork> {
  const [drawing, ...layers] = await Promise.all([mockup(), ...names.map(picture)]);
  return { mockup: drawing, pictures: Object.fromEntries(names.map((name, i) => [name, layers[i]])) as Record<Picture, Layer> };
}

/**
 * A short film that plays by itself once it is on screen, and again the next time it comes back.
 * There is nothing to press. Anyone who has asked for less motion sees how it ends instead.
 */
export function Film({ script, needs, label, lasts, second = false, framed = false, tool, captioned = false, children }: { script: Script; /** The pictures it uses. Only these are fetched. */ needs: Picture[]; label: string; lasts: number; /** On a wide screen it waits for the film on its left. */ second?: boolean; framed?: boolean; tool?: ReactNode; captioned?: boolean; children?: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hand = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLParagraphElement>(null);
  // As text, so that an equal list is not a new one.
  const wanted = needs.join(" ");

  useEffect(() => {
    const stage = box.current!;
    const pen = canvas.current!.getContext("2d")!;
    let draw: ((at: number, pen: CanvasRenderingContext2D) => void) | null = null;
    let gone = false;
    let showing = false;
    let frame = 0;

    const set: Set = {
      stage,
      hand: (spot) => {
        const el = hand.current;
        if (!el) return;
        el.style.opacity = spot ? "1" : "0";
        if (!spot) return;
        el.style.transform = `translate(${(spot.x / SIZE) * 100}cqw, ${(spot.y / SIZE) * 100}cqw) rotate(${spot.turn ?? 0}rad)`;
        if (spot.yarn) el.style.setProperty("--yarn", spot.yarn);
      },
      say: (left, right = "") => {
        const [a, b] = words.current?.children ?? [];
        if (!a || (a.textContent === left && b.textContent === right)) return;
        a.textContent = left;
        b.textContent = right;
        words.current!.style.justifyContent = right ? "space-between" : "center";
      },
    };
    const show = (at: number) => {
      stage.style.setProperty("--at", String(at));
      draw!(at, pen);
    };
    const play = () => {
      cancelAnimationFrame(frame);
      if (!draw || !showing) return;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return show(1);
      const began = performance.now() + (second && innerWidth >= 768 ? 1500 : 350);
      const next = (now: number) => {
        const at = Math.max(0, Math.min(1, (now - began) / lasts));
        show(at);
        if (at < 1) frame = requestAnimationFrame(next);
      };
      frame = requestAnimationFrame(next);
    };

    // Drawn just before it is needed, so ten films don't hold up the page.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        artwork(wanted.split(" ").filter(Boolean) as Picture[]).then(
          (art) => {
            if (gone) return;
            draw = script(art, set);
            show(matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0);
            play();
          },
          // Without the pictures the words still explain everything.
          () => {},
        );
      },
      { rootMargin: "400px" },
    );
    near.observe(stage);
    const seen = new IntersectionObserver(
      ([entry]) => {
        const now = entry.intersectionRatio >= 0.5;
        if (now && !showing) {
          showing = true;
          play();
        } else if (!entry.isIntersecting && showing) {
          showing = false;
          cancelAnimationFrame(frame);
        }
      },
      { threshold: [0, 0.5] },
    );
    seen.observe(stage);
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      near.disconnect();
      seen.disconnect();
    };
  }, [script, wanted, lasts, second]);

  return (
    <div className="mx-auto w-full max-w-[30rem]">
      <div ref={box} role="img" aria-label={label} className={framed ? "rounded-lg border-2 border-ink bg-ink bg-[radial-gradient(circle,#d9dce4_1.5px,transparent_2px)] bg-size-[18px_18px] bg-center p-[18px]" : ""}>
        <div className="@container relative aspect-square">
          <canvas ref={canvas} width={SIZE} height={SIZE} className={`absolute inset-0 h-full w-full ${framed ? "" : "rounded-lg"}`} />
          {children}
          {tool && (
            <div ref={hand} className="absolute left-0 top-0 w-0 opacity-0 transition-opacity duration-300">
              {tool}
            </div>
          )}
        </div>
      </div>
      {captioned && (
        <p ref={words} aria-hidden className="mt-3 flex min-h-[1.6em] justify-center gap-6 font-semibold">
          <span />
          <span />
        </p>
      )}
    </div>
  );
}
