import type { ReactNode } from "react";

/** The page's name in the middle, inside something the thread draws. The rest is centred below it. */
export function PictureHero({ title, picture, children }: { title: string; picture: "bag" | "frame" | "bubble"; children: ReactNode }) {
  const inside = { bag: "px-14 pb-10 pt-28 md:px-24 md:pb-16 md:pt-40", frame: "px-10 pb-12 pt-28 md:px-20 md:pb-20 md:pt-44", bubble: "px-8 pb-24 pt-10 md:px-20 md:pb-36 md:pt-16" }[picture];
  return (
    <div className="relative flex flex-col items-center pt-14 text-center md:pt-20">
      <div data-thread={picture} className={`max-w-full ${inside}`}>
        <h1 className="text-[clamp(3.4rem,10vw,8rem)] leading-[0.86]">{title}</h1>
      </div>
      <div data-thread="edge-left" className="mt-16 flex w-full flex-col items-center md:mt-20">
        {children}
      </div>
    </div>
  );
}
