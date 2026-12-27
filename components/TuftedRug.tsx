"use client";

import { useEffect, useRef } from "react";

type Tuft = { x: number; y: number; yarn: string; leanX: number; leanY: number };
/** Gives the colour of the yarn at a spot, or null off the edge. u and v run -1 to 1. Keep the same function between renders. */
export type Paint = (u: number, v: number) => string | null;

const SHADES = 5;
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c: number[]) => `rgb(${c.map(Math.round).join(" ")})`;

/** A small rug made of yarn tufts. They lean the way you stroke them and stay there, like the real thing. */
export function TuftedRug({ paint, label, className = "" }: { paint: Paint; label: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current!;
    const pen = el.getContext("2d")!;
    let tufts: Tuft[] = [];
    let size = 0;
    let gap = 9;
    let frame = 0;
    let sweep = 0;

    const plant = () => {
      const next = el.clientWidth;
      if (!next || next === size) return;
      size = next;
      const sharp = Math.min(devicePixelRatio, 2);
      el.width = el.height = Math.round(size * sharp);
      pen.setTransform(sharp, 0, 0, sharp, 0, 0);
      gap = size < 400 ? 7.5 : 9;
      tufts = [];
      for (let row = 0; row * gap < size; row++) {
        for (let col = 0; col * gap < size; col++) {
          // The same uneven spacing every time, so nothing jumps when the rug is redrawn.
          const wobble = Math.sin(row * 12.9 + col * 78.2) * 1.6;
          const x = (col + (row % 2 ? 0.5 : 0)) * gap + wobble;
          const y = row * gap + wobble / 2;
          const [u, v] = [(x / size) * 2 - 1, (y / size) * 2 - 1];
          const yarn = paint(u, v);
          if (yarn === null) continue;
          tufts.push({ x, y, yarn, leanX: 0.1 + wobble * 0.1, leanY: 0.3 });
        }
      }
      draw();
    };

    const draw = () => {
      frame = 0;
      pen.clearRect(0, 0, size, size);
      pen.lineCap = "round";
      const groups = new Map<string, { light: number[]; line: Path2D }>();
      for (const t of tufts) {
        // Pile that leans towards you looks darker than pile that leans away.
        const shade = Math.max(0, Math.min(SHADES - 1, Math.round((0.5 - (t.leanX * 0.5 + t.leanY * 0.7) / 1.8) * (SHADES - 1))));
        const key = `${t.yarn} ${shade}`;
        let group = groups.get(key);
        if (!group) {
          let colour = hex(t.yarn);
          colour = shade < 2 ? mix(colour, [0, 0, 0], (2 - shade) * 0.1) : mix(colour, [255, 255, 255], (shade - 2) * 0.13 + 0.03);
          groups.set(key, (group = { light: colour, line: new Path2D() }));
        }
        group.line.moveTo(t.x, t.y);
        group.line.lineTo(t.x + t.leanX * gap * 0.75, t.y + t.leanY * gap * 0.75);
      }
      pen.lineWidth = gap * 1.6;
      for (const { light, line } of groups.values()) {
        pen.strokeStyle = css(mix(light, [0, 0, 0], 0.28));
        pen.stroke(line);
      }
      pen.lineWidth = gap * 0.62;
      for (const { light, line } of groups.values()) {
        pen.strokeStyle = css(light);
        pen.stroke(line);
      }
    };
    const redraw = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const stroke = (x: number, y: number, dx: number, dy: number) => {
      const speed = Math.hypot(dx, dy);
      if (speed < 0.5) return;
      const hand = size * 0.13;
      for (const t of tufts) {
        const near = 1 - Math.hypot(t.x - x, t.y - y) / hand;
        if (near <= 0) continue;
        const pull = Math.min(1, near * 1.6);
        t.leanX += (dx / speed - t.leanX) * pull;
        t.leanY += (dy / speed - t.leanY) * pull;
      }
      redraw();
    };

    let from: { x: number; y: number } | null = null;
    const spot = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const down = (e: PointerEvent) => {
      from = spot(e);
    };
    const move = (e: PointerEvent) => {
      const p = spot(e);
      if (from) stroke(p.x, p.y, p.x - from.x, p.y - from.y);
      from = p;
    };
    const leave = () => {
      from = null;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointercancel", leave);

    const resized = new ResizeObserver(plant);
    resized.observe(el);

    // One stroke of an unseen hand, the first time the rug is on screen, to show that it moves.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const began = performance.now() + 500;
        let was = { x: 0, y: size * 0.6 };
        const hand = (now: number) => {
          const t = (now - began) / 1300;
          if (t > 0) {
            const p = { x: size * t, y: size * (0.6 - 0.25 * Math.sin(t * Math.PI * 1.5)) };
            stroke(p.x, p.y, p.x - was.x, p.y - was.y);
            was = p;
          }
          if (t < 1) sweep = requestAnimationFrame(hand);
        };
        sweep = requestAnimationFrame(hand);
      },
      { threshold: 0.4 },
    );
    seen.observe(el);

    return () => {
      resized.disconnect();
      seen.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(sweep);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointercancel", leave);
    };
  }, [paint]);

  // Sideways strokes reach the rug on a phone. Up and down still scrolls the page.
  return <canvas ref={canvas} role="img" aria-label={label} className={`block aspect-square w-full touch-pan-y select-none ${className}`} />;
}
