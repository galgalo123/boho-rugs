/**
 * One strand of the red yarn, stretched to fill its parent. Coordinates run 0 to 100
 * both ways. Sections hand the strand on by ending and starting at the same x.
 */
export function Yarn({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={`pointer-events-none absolute inset-0 h-full w-full overflow-visible ${className}`}>
      <path d={d} fill="none" stroke="var(--color-yarn)" strokeWidth={8} strokeLinecap="round" vectorEffect="non-scaling-stroke" className="max-md:[stroke-width:6px]" />
    </svg>
  );
}

/** Carries the thread from where it leaves the 92px header logo to the top edge of the page content. */
export function YarnFromLogo() {
  return (
    <svg aria-hidden viewBox="0 0 10 34" width="10" height="34" className="pointer-events-none absolute left-[94.500px] top-[-34px] z-50 overflow-visible md:left-[114.500px]">
      <path d="M-.7 -.6C-8 8 -7 21 -2 34.500H6C2 22 -4 10 .7 .6Z" fill="var(--color-yarn)" className="max-md:hidden" />
      <path d="M-.7 -.6C-8 8 -6 21 -1 34.500H5C1.500 22 -4 10 .7 .6Z" fill="var(--color-yarn)" className="md:hidden" />
    </svg>
  );
}

// On a phone the thread is built from pieces that follow the content, so it never runs over words when
// text wraps differently. Each piece starts where the one before it ended, heading straight down.
// x runs 0 to 100 across the whole screen: the margins are about 0 to 5 and 95 to 100.
export const LEFT = 2.8;
export const RIGHT = 97.2;

/** Swings the thread from one side to the other in the space between two blocks. */
export function YarnCross({ from, to, className = "h-20" }: { from: number; to: number; className?: string }) {
  return (
    <div aria-hidden className={`relative -mx-5 md:hidden ${className}`}>
      <Yarn d={`M${from} 0C${from} 75 ${to} 25 ${to} 100`} />
    </div>
  );
}

/** Runs beside a block, or along any path behind it. The block must be `relative`. */
export function YarnBeside({ x, d = `M${x} 0C${x! - 1} 35 ${x! + 1} 65 ${x} 100` }: { x?: number; d?: string }) {
  return (
    <div aria-hidden className="absolute inset-y-0 -inset-x-5 md:hidden">
      <Yarn d={d} />
    </div>
  );
}

/** Goes under a photo from the left, shows for a moment on the right, and comes out on the side given. */
export const under = (out: number) => `M${LEFT} 0C${LEFT} 12 20 8 50 14C85 20 99 24 99 34C99 46 60 44 40 50C10 58 1 60 1 70C1 84 ${out} 74 ${out} 88V100`;
