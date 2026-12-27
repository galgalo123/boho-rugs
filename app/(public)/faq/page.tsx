import type { Metadata } from "next";
import { PageBlocks } from "@/components/PageBlocks";
import { TextPage } from "@/components/TextPage";
import { AskEnd, ThreadHero } from "@/components/ThreadParts";
import { YarnTrail } from "@/components/YarnTrail";
import { questions, sections } from "@/lib/content";
import { siteSettings } from "@/lib/public";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Questions", description: "Answers about custom rugs, prices, timing, deposits and delivery." };

// Waits for the current details, as the layout above explains.
export const instant = false;

export default async function Page() {
  const settings = await siteSettings();
  // Only finished answers show. The rest are offered as questions to ask us directly.
  const { answered, open } = questions(settings.faq);
  if (!answered.length) return <TextPage title="Questions" page="faq" />;
  const intro = sections(settings.faq).intro.filter((block) => block.kind !== "paragraph" || !block.text.includes("["));

  return (
    <YarnTrail>
      <ThreadHero title="Questions" intro={intro} picture={<div data-thread="question" aria-hidden className="mx-auto h-64 w-52 md:h-[26rem] md:w-full md:max-w-80" />} />

      <div className="wrap relative mt-20 md:mt-28 md:grid md:grid-cols-12">
        <div data-thread="left" className="md:col-span-8 md:col-start-5">
          {answered.map((part, i) => (
            <details key={part.id} name="question" open={i === 0} className="question border-b-2 border-ink first:border-t-2">
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 hover:text-blue">
                <h2 id={part.id} className="scroll-mt-10 text-3xl md:text-4xl">
                  {part.title}
                </h2>
                <svg aria-hidden viewBox="0 0 30 30" className="size-9 shrink-0">
                  <path d="M3 15C10 13 20 17 27 15" fill="none" stroke="var(--color-yarn)" strokeWidth="5" strokeLinecap="round" />
                  <path d="M15 3C13 10 17 20 15 27" fill="none" stroke="var(--color-yarn)" strokeWidth="5" strokeLinecap="round" className="upright" />
                </svg>
              </summary>
              <div className="max-w-[56ch] space-y-5 pb-8 text-lg">
                <PageBlocks blocks={part.blocks} />
              </div>
            </details>
          ))}
        </div>
      </div>

      {open.length > 0 && (
        <section aria-labelledby="ask-us" className="wrap relative mt-20 md:mt-28 md:grid md:grid-cols-12 md:gap-x-8">
          <div data-thread="right" className="md:col-span-7">
            <h2 id="ask-us" className="text-4xl md:text-5xl">
              Ask us these directly
            </h2>
            <ul className="mt-5">
              {open.map((part) => (
                <li key={part.id}>
                  <a href={whatsappLink(settings.whatsappNumber, `Hi Boho Rugs. ${part.title}`)} target="_blank" rel="noreferrer" className="flex min-h-13 items-center text-xl font-bold text-blue underline underline-offset-4 hover:text-blue-deep">
                    {part.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <AskEnd title="Got a different question?" href={whatsappLink(settings.whatsappNumber, "Hi Boho Rugs, I have a question.")} />
    </YarnTrail>
  );
}
