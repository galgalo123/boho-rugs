import type { Metadata } from "next";
import { DepositSum } from "@/components/DepositSum";
import { PageBlocks } from "@/components/PageBlocks";
import { TextPage } from "@/components/TextPage";
import { AskEnd, JumpLinks, ThreadHero, ThreadSection } from "@/components/ThreadParts";
import { YarnTrail } from "@/components/YarnTrail";
import { depositExample, isUnfinished, plain, reminderDays, sections } from "@/lib/content";
import { siteSettings } from "@/lib/public";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Policies", description: "Deposits, refunds, returns, delivery and privacy at Boho Rugs." };

// Waits for the current details, as the layout above explains.
export const instant = false;

/** The wait for a balance, as knots along a thread spaced by the day. */
function Reminders({ days }: { days: number[] }) {
  const last = days[days.length - 1];
  return (
    <ol className="relative mt-8 h-28 max-w-[34rem]">
      <li aria-hidden className="absolute inset-x-0 top-3 h-2 rounded-full bg-yarn" />
      {["First reminder", "Second reminder", "We may cancel"].map((what, i) => (
        <li key={what} className={`absolute top-0 w-24 ${i === 2 ? "-translate-x-full text-right" : ""}`} style={{ left: `${(days[i] / last) * 100}%` }}>
          <span aria-hidden className={`block size-8 rounded-full border-[6px] border-yarn ${i === 2 ? "ml-auto bg-yarn" : "bg-paper"}`} />
          <span className="mt-2 block font-display text-xl font-extrabold leading-none tracking-tight">Day {days[i]}</span>
          <span className="block text-base leading-tight">{what}</span>
        </li>
      ))}
    </ol>
  );
}

export default async function Page() {
  const settings = await siteSettings();
  if (isUnfinished(settings.policies)) return <TextPage title="Policies" page="policies" />;
  const { intro, sections: parts } = sections(settings.policies);
  const sum = depositExample(settings.policies);

  return (
    <YarnTrail>
      <ThreadHero title="Policies" intro={intro} picture={<div data-thread="bow" aria-hidden className="mx-auto h-56 max-w-[24rem] md:h-80" />} />
      <JumpLinks label="Jump to" sections={parts} />

      {parts.map((part, i) => {
        const side = i % 2 ? "left" : "right";
        const words = plain(part.blocks);
        const days = reminderDays(words);
        if (sum && depositExample(`${sum.percent}% of the rug ${words}`)) {
          return (
            <ThreadSection key={part.id} section={part} thread={`edge-${side}`} half={false}>
              <div className="mt-6 grid gap-10 md:grid-cols-12 md:gap-x-8">
                <div className="space-y-5 text-lg md:col-span-5">
                  <PageBlocks blocks={part.blocks} />
                </div>
                <div className="md:col-span-7">
                  <DepositSum {...sum} />
                </div>
              </div>
            </ThreadSection>
          );
        }
        if (days) {
          return (
            <ThreadSection key={part.id} section={part} thread={side}>
              <Reminders days={days} />
              <div className="mt-6 max-w-[56ch] space-y-5 text-lg">
                <PageBlocks blocks={part.blocks} />
              </div>
            </ThreadSection>
          );
        }
        return <ThreadSection key={part.id} section={part} thread={side} />;
      })}

      <AskEnd title="Something not clear?" href={whatsappLink(settings.whatsappNumber, "Hi Boho Rugs, I have a question about your policies.")} />
    </YarnTrail>
  );
}
