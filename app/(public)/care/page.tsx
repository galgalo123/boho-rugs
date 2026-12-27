import type { Metadata } from "next";
import { TextPage } from "@/components/TextPage";
import { AskEnd, BackToList, JumpLinks, ThreadHero, ThreadSection } from "@/components/ThreadParts";
import { TickSteps } from "@/components/TickSteps";
import { YarnTrail } from "@/components/YarnTrail";
import { isUnfinished, labelled, sections, type Section } from "@/lib/content";
import { siteSettings } from "@/lib/public";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Rug care", description: "How to vacuum, spot clean and store a hand-tufted acrylic rug with a non-slip backing." };

// Waits for the current details, as the layout above explains.
export const instant = false;

const onlyList = ({ blocks: [first, ...rest] }: Section) => (first?.kind === "list" && !rest.length ? first.items : null);

/** A cross stitched in the red yarn. */
function Cross() {
  return (
    <svg aria-hidden viewBox="0 0 30 30" className="mt-1 size-7 shrink-0">
      <path d="M4 5C12 11 18 19 26 25M25 4C19 12 11 18 4 26" fill="none" stroke="var(--color-yarn)" strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

export default async function Page() {
  const settings = await siteSettings();
  if (isUnfinished(settings.care)) return <TextPage title="Rug care" page="care" />;
  const { intro, sections: parts } = sections(settings.care);

  return (
    <YarnTrail>
      <ThreadHero
        title="Rug care"
        intro={intro}
        picture={<div data-thread="heart" aria-hidden className="mx-auto aspect-square w-64 md:w-full md:max-w-80" />}
      />
      <JumpLinks label="Jump to" sections={parts} />

      {parts.map((part, i) => {
        const side = i % 2 ? "left" : "right";
        const items = onlyList(part);
        const marks = labelled(part.blocks);
        if (marks) {
          return (
            <ThreadSection key={part.id} section={part} sections={parts} thread={`edge-${side}`} half={false}>
              <dl className="mt-8 grid gap-4 md:grid-cols-2 md:gap-6">
                {marks.map(([mark, advice]) => (
                  <div key={mark} className="rounded-2xl border-2 border-ink bg-paper p-6">
                    <dt className="font-display text-3xl font-extrabold leading-none tracking-tight">{mark}</dt>
                    <dd className="mt-3 max-w-[46ch] text-lg wrap-anywhere">{advice}</dd>
                  </div>
                ))}
              </dl>
            </ThreadSection>
          );
        }
        if (items && /spill/i.test(part.title)) {
          return (
            <ThreadSection key={part.id} section={part} sections={parts} thread={side}>
              <TickSteps steps={items} />
            </ThreadSection>
          );
        }
        if (items && /don[’']t|never/i.test(part.title)) {
          return (
            <section key={part.id} aria-labelledby={part.id} className="mt-20 bg-ink py-20 text-paper md:mt-28 md:py-28">
              <div className="wrap relative">
                <div data-thread={`edge-${side}`} className="md:grid md:grid-cols-12 md:gap-x-8">
                  <h2 id={part.id} className="scroll-mt-20 text-6xl md:col-span-5 md:text-8xl">
                    {part.title}
                  </h2>
                  <ul className="mt-8 space-y-5 text-xl font-semibold md:col-span-6 md:col-start-7 md:mt-2">
                    {items.map((item, n) => (
                      <li key={n} className="flex gap-4 wrap-anywhere">
                        <Cross />
                        {item}
                      </li>
                    ))}
                    <li>
                      <BackToList sections={parts} />
                    </li>
                  </ul>
                </div>
              </div>
            </section>
          );
        }
        return <ThreadSection key={part.id} section={part} sections={parts} thread={side} />;
      })}

      <AskEnd title="Not sure about a mark?" href={whatsappLink(settings.whatsappNumber, "Hi Boho Rugs, I have a question about looking after my rug.")} />
    </YarnTrail>
  );
}
