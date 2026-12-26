import type { Metadata } from "next";
import Link from "next/link";
import { siteSettings } from "@/lib/public";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Custom order", description: "Send a picture and we’ll tuft it into a rug. You get a price and a finish date before anything starts." };

const MESSAGE = `Hi Boho Rugs, I’d like a custom rug.

Size (ft or cm):
Shape:
Colours:
Budget (optional):
Needed by (optional):
Delivery area:

My inspiration photos are in the next message.`;

const bring = [
  ["Your picture", "A photo, a drawing or a screenshot. Send as many as you need, right in the chat."],
  ["The size", "In feet or centimetres. A rough guess is fine, we’ll check it with you."],
  ["Shape and colours", "Rectangle, round, or cut to the shape of the picture itself."],
  ["Date and budget", "Only if you have them. They help us tell you what’s possible."],
] as const;

// Waits for the current details, as the layout above explains.
export const instant = false;

export default async function CustomOrder() {
  const { whatsappNumber } = await siteSettings();
  return (
    <div className="wrap pb-24 pt-10 md:pt-16">
      <div className="grid gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-6">
          <h1 className="text-6xl md:text-8xl">Custom order</h1>
          <p className="mt-6 max-w-[44ch] text-lg">Tell us what you want on WhatsApp. The message is started for you, so you only fill in the blanks and add your photos.</p>
          <a href={whatsappLink(whatsappNumber, MESSAGE)} target="_blank" rel="noreferrer" className="btn mt-8 bg-blue text-lg text-paper hover:bg-blue-deep max-sm:w-full">
            Start on WhatsApp
          </a>
          <p className="mt-4 max-w-[44ch] text-soft">Asking for a price is free. Work starts only after you’ve agreed the price and paid a deposit.</p>
        </div>
        <div className="md:col-span-5 md:col-start-8">
          <h2 className="text-3xl">What to send</h2>
          <dl className="mt-5 divide-y-2 divide-ink border-y-2 border-ink">
            {bring.map(([what, why]) => (
              <div key={what} className="py-4">
                <dt className="text-lg font-bold">{what}</dt>
                <dd className="max-w-[44ch]">{why}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6">
            Not sure about the size?{" "}
            <Link href="/size-guide" className="font-bold text-blue underline underline-offset-4">
              Try it in your room
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
