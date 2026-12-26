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
