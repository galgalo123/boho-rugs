import type { ReactNode } from "react";
import type { Block, Section } from "@/lib/content";
import { drawingFor } from "@/lib/drawings";
import type { Side } from "@/lib/yarn-path";
import { PageBlocks } from "./PageBlocks";

// The pieces the rug care, policies and questions pages share. Each sits inside a YarnTrail.

/** The page's name, its opening words and a picture beside them. */
export function ThreadHero({ title, intro, picture, children }: { title: string; intro: Block[]; picture: ReactNode; children?: ReactNode }) {
  return (
    <div className="wrap relative grid gap-y-14 pt-14 md:grid-cols-12 md:items-center md:gap-x-8 md:pt-24">
      <div className="md:col-span-7">
        <div data-thread="edge-right" className="md:contents">
          <h1 className="text-[clamp(3.6rem,10vw,8.5rem)] leading-[0.86]">{title}</h1>
          <div className="mt-6 max-w-[46ch] space-y-4 text-xl">
            <PageBlocks blocks={intro} />
          </div>
          {children}
        </div>
      </div>
      <div className="md:col-span-5">{picture}</div>
    </div>
  );
}

/** A short page needs no list of its parts. */
const listed = (sections: Section[]) => sections.length >= 4;

/** The way back to the tiles from a part further down. */
export function BackToList({ sections }: { sections: Section[] }) {
  if (!listed(sections)) return null;
  return (
    <a href="#list" className="mt-4 inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:text-blue">
      Back to the list
    </a>
  );
}

/** Tiles that jump to each part of a long page. A tile's drawing stitches itself again when you point at it. */
export function JumpLinks({ label, sections }: { label: string; sections: Section[] }) {
  if (!listed(sections)) return null;
  const across = sections.length > 8 ? "md:w-[calc((100%-4rem)/5)]" : "md:w-[calc((100%-3rem)/4)]";
  return (
    <nav id="list" aria-label={label} className="scroll-mt-22 wrap relative mt-20 md:mt-24">
      <ul data-thread="edge-left" className="flex flex-wrap justify-center gap-3 md:gap-4">
        {sections.map((s) => (
          <li key={s.id} className={`w-[calc(50%-0.375rem)] ${across}`}>
            <a href={`#${s.id}`} className="tile flex h-full min-h-36 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-ink bg-paper px-3 py-5 text-center transition-colors hover:bg-ink hover:text-paper md:min-h-40">
              <svg aria-hidden viewBox="0 0 60 60" className="size-13 shrink-0 overflow-visible">
                <path d={drawingFor(s.title)} pathLength={1} fill="none" stroke="var(--color-yarn)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-balance font-display text-xl font-extrabold leading-none tracking-tight md:text-2xl">{s.title}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** One part of the page. `half` leaves the other side of a wide screen free for the thread. */
export function ThreadSection({ section, sections, thread, half = true, children }: { section: Section; /** All the parts of the page. */ sections: Section[]; thread: Side; half?: boolean; children?: ReactNode }) {
  return (
    <section aria-labelledby={section.id} className="wrap relative mt-20 md:mt-28 md:grid md:grid-cols-12 md:gap-x-8">
      <div data-thread={thread} className={half ? (thread.endsWith("left") ? "md:col-span-6 md:col-start-7" : "md:col-span-6") : "md:col-span-12"}>
        <h2 id={section.id} className="scroll-mt-20 text-5xl md:text-6xl">
          {section.title}
        </h2>
        {children ?? (
          <div className="mt-5 max-w-[56ch] space-y-5 text-lg">
            <PageBlocks blocks={section.blocks} />
          </div>
        )}
        <BackToList sections={sections} />
      </div>
    </section>
  );
}

/** Where the thread runs out: a way to ask a person. */
export function AskEnd({ title, href }: { title: string; href: string }) {
  return (
    <div className="wrap relative mt-20 pb-24 md:mt-28 md:pb-32">
      <div data-thread="edge-right">
        <p className="max-w-[16ch] font-display text-4xl font-extrabold leading-none tracking-tight md:text-6xl">{title}</p>
      </div>
      <a data-thread="end" href={href} target="_blank" rel="noreferrer" className="btn mt-10 bg-blue text-paper hover:bg-blue-deep">
        Ask on WhatsApp
      </a>
    </div>
  );
}
