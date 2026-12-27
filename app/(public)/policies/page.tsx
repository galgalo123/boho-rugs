import type { Metadata } from "next";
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

/** The wait for a reply, as knots along a thread spaced by the day. */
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

const kes = (amount: number) => `KES ${amount.toLocaleString("en-US")}`;

/** The worked example from the policy itself, set out as a sum. */
function DepositExample({ percent, price, delivery }: { percent: number; price: number; delivery: number }) {
  const deposit = Math.round((price * percent) / 100);
  const rows = [
    ["Price of the rug", price],
    [`Deposit, ${percent}%, before work starts`, deposit],
    ["The rest of the price", price - deposit],
    ["Delivery", delivery],
  ] as const;
  return (
    <div className="rounded-3xl border-2 border-ink bg-paper p-6 md:p-10">
      <h3 className="text-3xl">An example</h3>
      <dl className="mt-5 text-lg">
        {rows.map(([what, amount]) => (
          <div key={what} className="flex items-baseline justify-between gap-6 border-b border-rule py-3">
            <dt>{what}</dt>
            <dd className="whitespace-nowrap font-bold tabular-nums">{kes(amount)}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-6 pt-4 font-display text-2xl font-extrabold leading-tight tracking-tight md:text-3xl">
          <dt>Balance, when it arrives</dt>
          <dd className="whitespace-nowrap tabular-nums">{kes(price - deposit + delivery)}</dd>
        </div>
      </dl>
    </div>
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
            <ThreadSection key={part.id} section={part} sections={parts} thread={`edge-${side}`} half={false}>
              <div className="mt-6 grid gap-10 md:grid-cols-12 md:gap-x-8">
                <div className="space-y-5 text-lg md:col-span-5">
                  <PageBlocks blocks={part.blocks} />
                </div>
                <div className="md:col-span-7">
                  <DepositExample {...sum} />
                </div>
              </div>
            </ThreadSection>
          );
        }
        if (days) {
          return (
            <ThreadSection key={part.id} section={part} sections={parts} thread={side}>
              <Reminders days={days} />
              <div className="mt-6 max-w-[56ch] space-y-5 text-lg">
                <PageBlocks blocks={part.blocks} />
              </div>
            </ThreadSection>
          );
        }
        return <ThreadSection key={part.id} section={part} sections={parts} thread={side} />;
      })}

      <AskEnd title="Something not clear?" href={whatsappLink(settings.whatsappNumber, "Hi Boho Rugs, I have a question about your policies.")} />
    </YarnTrail>
  );
}
