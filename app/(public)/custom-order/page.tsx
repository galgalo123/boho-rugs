import type { Metadata } from "next";
import Link from "next/link";
import { PictureHero } from "@/components/PictureHero";
import { RugSketch } from "@/components/RugSketch";
import { YarnTrail } from "@/components/YarnTrail";
import { siteSettings } from "@/lib/public";
import { orderMessage } from "@/lib/sketch";
import { whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Custom order", description: "Send a picture and we’ll tuft it into a rug. You get a price and a finish date before anything starts." };

/** Each has a small drawing in the red thread. */
const bring = [
  ["Your picture", "A photo, a drawing or a screenshot. Send as many as you need, right in the chat.", "M6 10H54V50H6ZM6 42L22 26L34 38L42 30L54 41M41 20a3 3 0 1 0 .1 0"],
  ["The size", "In feet or centimetres. A rough guess is fine, we’ll check it with you.", "M4 40L40 4L56 20L20 56ZM13 31L19 37M22 22L31 31M31 13L37 19"],
  ["Shape and colours", "Rectangle, round, or cut to the shape of the picture itself.", "M6 8H32V30H6ZM41 24a15 15 0 1 1 -.1 0"],
  ["Date and budget", "Only if you have them. They help us tell you what’s possible.", "M7 12H53V54H7ZM7 25H53M20 5V17M40 5V17M21 39L28 46L41 33"],
] as const;

// Waits for the current details, as the layout above explains.
export const instant = false;

export default async function CustomOrder() {
  const { whatsappNumber } = await siteSettings();
  return (
    <YarnTrail>
      <div className="wrap relative">
        <PictureHero title="Custom order" picture="bubble">
          <p className="max-w-[46ch] text-balance text-lg">Tell us what you want on WhatsApp. The message is started for you, so you only fill in the blanks and add your photos.</p>
          <a href={whatsappLink(whatsappNumber, orderMessage())} target="_blank" rel="noreferrer" className="btn mt-7 bg-blue text-lg text-paper hover:bg-blue-deep max-sm:w-full">
            Start on WhatsApp
          </a>
          <p className="mt-4 max-w-[46ch] text-balance text-soft">Asking for a price is free. Work starts only after you’ve agreed the price and paid a deposit.</p>
        </PictureHero>

        <section aria-labelledby="sketch" data-thread="edge-right" className="mt-20 md:mt-28">
          <h2 id="sketch" className="text-center text-5xl md:text-7xl">
            Sketch your rug
          </h2>
          <RugSketch whatsappNumber={whatsappNumber} />
        </section>
      </div>

      <section aria-labelledby="send" className="mt-20 bg-ink py-20 text-paper md:mt-28 md:py-28">
        <div className="wrap relative text-center">
          <div data-thread="edge-left">
            <h2 id="send" className="text-5xl md:text-7xl">
              What to send
            </h2>
            <dl className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {bring.map(([what, why, drawing]) => (
                <div key={what} className="flex flex-col items-center">
                  <dt className="font-display text-3xl font-extrabold leading-none tracking-tight">
                    <svg aria-hidden viewBox="0 0 60 60" className="mx-auto mb-4 size-20 overflow-visible">
                      <path d={drawing} pathLength={1} fill="none" stroke="var(--color-yarn)" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" className="stitched" />
                    </svg>
                    {what}
                  </dt>
                  <dd className="mt-3 max-w-[30ch] text-balance">{why}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <div className="wrap relative flex flex-col items-center pb-24 pt-20 text-center md:pb-32 md:pt-28">
        <p data-thread="edge-right" className="font-display text-4xl font-extrabold leading-none tracking-tight md:text-6xl">
          Not sure about the size?
        </p>
        <Link data-thread="end" href="/size-guide" className="btn mt-8 border-2 border-ink bg-paper hover:bg-ink hover:text-paper">
          Try it in your room
        </Link>
      </div>
    </YarnTrail>
  );
}
