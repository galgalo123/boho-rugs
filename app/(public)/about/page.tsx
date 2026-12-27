import type { Metadata } from "next";
import Link from "next/link";
import type { ComponentType } from "react";
import { BackingFilm, CuttingFilm, DoneFilm, GlueFilm, IdeaFilm, MockupFilm, OutlineFilm, SketchToRug, TrimmingFilm, TuftingFilm, YarnFilm } from "@/components/making/films";
import { PageBlocks } from "@/components/PageBlocks";
import { TextPage } from "@/components/TextPage";
import { ThreadHero } from "@/components/ThreadParts";
import { YarnTrail } from "@/components/YarnTrail";
import { isUnfinished, sections } from "@/lib/content";
import { siteSettings } from "@/lib/public";
import { stepsFor, type StepName } from "@/lib/rug-making";

export const metadata: Metadata = { title: "About", description: "A rug tufting studio in Nairobi, Kenya. See how a sketch becomes a one of one rug, step by step." };

// Waits for the current details, as the layout above explains.
export const instant = false;

const FILMS: Record<StepName, ComponentType<{ second: boolean }>> = {
  idea: IdeaFilm,
  mockup: MockupFilm,
  yarn: YarnFilm,
  outline: OutlineFilm,
  tufting: TuftingFilm,
  glue: GlueFilm,
  cutting: CuttingFilm,
  backing: BackingFilm,
  trimming: TrimmingFilm,
  done: DoneFilm,
};

/** The two ways to get a rug. */
function WaysToBuy({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col gap-3 sm:flex-row ${className}`}>
      <Link href="/shop" className="btn bg-blue text-paper hover:bg-blue-deep">
        Shop available rugs
      </Link>
      <Link href="/custom-order" className="btn border-2 border-ink bg-paper hover:bg-ink hover:text-paper">
        Request a custom rug
      </Link>
    </div>
  );
}

export default async function Page() {
  const settings = await siteSettings();
  if (isUnfinished(settings.about)) return <TextPage title="About" page="about" />;
  const { intro, sections: parts } = sections(settings.about);
  const steps = stepsFor(parts.map((part) => part.title));
  // Two steps side by side on a wide screen.
  const rows = Array.from({ length: Math.ceil(parts.length / 2) }, (_, i) => parts.slice(i * 2, i * 2 + 2));

  return (
    <YarnTrail>
      <ThreadHero
        title="About"
        intro={intro}
        picture={
          steps.some(Boolean) && (
            <>
              {/* Takes the thread over the title to the right, clear of the long introduction. */}
              <div data-thread="edge-right" aria-hidden className="absolute right-10 top-10 h-4 w-px max-md:hidden" />
              <div data-thread="under">
                <SketchToRug />
              </div>
              {/* On a tablet the words run on below the picture, so the thread waits until they end. */}
              <div data-thread="edge-right" aria-hidden className="absolute bottom-0 right-10 hidden h-4 w-px md:max-lg:block" />
            </>
          )
        }
      >
        <WaysToBuy className="mt-8 md:max-lg:flex-col md:max-lg:items-start" />
      </ThreadHero>

      {rows.map((row, r) => (
        <div key={row[0].id} className="wrap relative mt-20 md:mt-28">
          {/* Headings, words and pictures line up across the pair. */}
          <div data-thread={r % 2 ? "edge-right" : "edge-left"} className={`grid gap-y-20 md:grid-rows-[auto_auto_auto] md:gap-x-16 md:gap-y-0 lg:gap-x-24 ${row.length > 1 ? "md:grid-cols-2" : ""}`}>
            {row.map((part, i) => {
              const step = steps[r * 2 + i];
              const StepFilm = step && FILMS[step];
              return (
                <section key={part.id} aria-labelledby={part.id} className="text-center md:row-span-3 md:grid md:grid-rows-subgrid">
                  <h2 id={part.id} className="scroll-mt-10 text-4xl lg:text-5xl">
                    {part.title}
                  </h2>
                  <div className="mx-auto mt-4 max-w-[46ch] space-y-4 text-pretty">
                    <PageBlocks blocks={part.blocks} />
                  </div>
                  {StepFilm && (
                    <div className={`mt-8 ${step === "yarn" ? "pb-20" : ""}`}>
                      <StepFilm second={i === 1} />
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </div>
      ))}

      <div className="wrap relative mt-20 pb-24 text-center md:mt-28 md:pb-32">
        <p data-thread={rows.length % 2 ? "edge-right" : "edge-left"} className="text-balance font-display text-4xl font-extrabold leading-none tracking-tight md:text-6xl">
          Want one on your floor?
        </p>
        <div data-thread="end" className="mx-auto mt-10 w-fit">
          <WaysToBuy />
        </div>
      </div>
    </YarnTrail>
  );
}
