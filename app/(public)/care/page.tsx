import type { Metadata } from "next";
import { StainPicker } from "@/components/StainPicker";
import { TextPage } from "@/components/TextPage";
import { AskEnd, JumpLinks, ThreadHero, ThreadSection } from "@/components/ThreadParts";
import { TickSteps } from "@/components/TickSteps";
import { TuftedRug } from "@/components/TuftedRug";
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
        picture={
          <figure>
            <div data-thread="under" className="mx-auto max-w-[27rem]">
              <TuftedRug design="flower" label="A small tufted rug with a flower on it" className="cursor-grab" />
            </div>
            <figcaption className="mx-auto mt-3 w-fit bg-paper px-3 text-center font-semibold">Stroke the yarn. It stays put.</figcaption>
          </figure>
        }
      />
      <JumpLinks label="Jump to" sections={parts} />

      {parts.map((part, i) => {
        const side = i % 2 ? "left" : "right";
        const items = onlyList(part);
        const marks = labelled(part.blocks);
        if (marks) {
          return (
            <ThreadSection key={part.id} section={part} thread={`edge-${side}`} half={false}>
              <StainPicker marks={marks} />
            </ThreadSection>
          );
        }
        if (items && /spill/i.test(part.title)) {
          return (
            <ThreadSection key={part.id} section={part} thread={side}>
              <TickSteps steps={items} />
            </ThreadSection>
          );
        }
        if (items && /don[’']t|never/i.test(part.title)) {
          return (
            <section key={part.id} aria-labelledby={part.id} className="mt-20 bg-ink py-20 text-paper md:mt-28 md:py-28">
              <div className="wrap relative">
                <div data-thread={`edge-${side}`} className="md:grid md:grid-cols-12 md:gap-x-8">
                  <h2 id={part.id} className="scroll-mt-10 text-6xl md:col-span-5 md:text-8xl">
                    {part.title}
                  </h2>
                  <ul className="mt-8 space-y-5 text-xl font-semibold md:col-span-6 md:col-start-7 md:mt-2">
                    {items.map((item, n) => (
                      <li key={n} className="flex gap-4 wrap-anywhere">
                        <Cross />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          );
        }
        return <ThreadSection key={part.id} section={part} thread={side} />;
      })}

      <AskEnd title="Not sure about a mark?" href={whatsappLink(settings.whatsappNumber, "Hi Boho Rugs, I have a question about looking after my rug.")} />
    </YarnTrail>
  );
}
