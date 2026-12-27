import type { ReactNode } from "react";

// The tools that follow your hand. Each one's working end is at 0 0, in the top left corner.

const Tool = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 100 100" className="block size-20 overflow-visible drop-shadow-[0_3px_3px_rgb(0_0_0/0.35)]">
    <g stroke="#fff" strokeWidth="3" strokeLinejoin="round" paintOrder="stroke">
      {children}
    </g>
  </svg>
);

export const MarkerPen = () => (
  <Tool>
    <g transform="rotate(-40)">
      <path d="M-3 1L3 1L6 16H-6Z" fill="#0b0b0b" />
      <path d="M-10 16H10V30H-10Z" fill="#4c4f57" />
      <path d="M-12 30H12V88Q12 94 6 94H-6Q-12 94 -12 88Z" fill="#0b0b0b" />
      <path d="M-12 46H12V60H-12Z" fill="#fff" stroke="none" />
    </g>
  </Tool>
);

/** The blue gun from the logo, with whichever yarn is loaded running out of the back. */
export const TuftingGun = () => (
  <Tool>
    <path d="M58 34C78 30 84 48 100 40S118 60 112 72" fill="none" stroke="var(--yarn)" strokeWidth="5" strokeLinecap="round" />
    <path d="M0 0L20 10L14 18Z" fill="#8c8e92" />
    <g transform="rotate(35 16 14)">
      <path d="M14 6H30V24H14Z" fill="#0b0b0b" />
      <path d="M30 0H74Q82 0 82 8V22Q82 30 74 30H30Z" fill="#1652f0" />
      <path d="M50 28H68L64 66Q63 70 58 70H48Q43 70 44 65Z" fill="#1652f0" />
      <path d="M44 32L38 44H47" fill="none" stroke="#0b0b0b" strokeWidth="5" strokeLinecap="round" />
      <path d="M40 9H70M40 16H70" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </g>
  </Tool>
);

export const Spreader = () => (
  <Tool>
    <g transform="rotate(-40)">
      <path d="M-24 0H24V22H-24Z" fill="#8c8e92" />
      <path d="M-24 22H24L10 38H-10Z" fill="#1652f0" />
      <path d="M-8 38H8V84Q8 92 0 92T-8 84Z" fill="#1652f0" />
    </g>
  </Tool>
);

/** Scissors pointing up, cutting where the blades meet. */
export const Scissors = () => (
  <svg viewBox="-30 -30 60 100" className="block h-20 w-12 overflow-visible drop-shadow-[0_3px_3px_rgb(0_0_0/0.35)]">
    <path d="M-9 -26L4 22L-4 22Z M9 -26L4 22L-4 22Z" fill="#c4c6c9" stroke="#0b0b0b" strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M-3 20L-13 42M3 20L13 42" stroke="#1652f0" strokeWidth="8" strokeLinecap="round" />
    <ellipse cx="-15" cy="50" rx="9" ry="13" fill="none" stroke="#1652f0" strokeWidth="7" />
    <ellipse cx="15" cy="50" rx="9" ry="13" fill="none" stroke="#1652f0" strokeWidth="7" />
    <circle cy="20" r="3" fill="#0b0b0b" />
  </svg>
);
