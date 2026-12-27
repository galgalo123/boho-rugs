import Image from "next/image";
import Link from "next/link";
import { RugCard } from "@/components/RugCard";
import { RugInRoom } from "@/components/RugInRoom";
import { LEFT, RIGHT, under, Yarn, YarnBeside, YarnCross, YarnFromLogo } from "@/components/Yarn";
import { homeRugs } from "@/lib/home";
import { galleryRugs, shopRugs } from "@/lib/public";
import { storage } from "@/lib/storage";

/** Where the three rugs sit on a wide screen. */
const READY_PLACES = ["max-md:col-start-1 max-md:row-start-1 max-md:mx-2 col-span-2 md:col-span-6", "max-md:col-start-1 max-md:row-start-3 md:col-span-4 md:col-start-9 md:mt-28 md:self-start", "max-md:col-start-2 max-md:row-start-3 md:col-span-4 md:col-start-2"];

/** Under two rugs side by side, showing in the gap between them. */
const BEHIND_PAIR = `M${LEFT} 0C${LEFT} 18 50 6 50 24V40C50 58 99 46 99 66C99 78 ${RIGHT} 86 ${RIGHT} 100`;

const steps = [
  ["Send your idea", "A photo, a sketch or a screenshot. Add the size and colours you’d like."],
  ["Get your price", "Every design is different, so we price each rug ourselves and give you a finish date."],
  ["We tuft it", "Work starts once you’ve paid a deposit. You’ll see progress as it grows."],
  ["Roll it out", "See the finished rug first, then we send it to you. You pay the balance after it’s delivered."],
] as const;

// Waits for the current details, as the layout above explains.
export const instant = false;

export default async function Home() {
  const { hero, ready, past } = homeRugs(...(await Promise.all([shopRugs(), galleryRugs()])));
  return (
    <>
      <section className="wrap relative">
        <YarnFromLogo />
        <div className="absolute inset-y-0 left-[116.500px] right-[7%] max-md:hidden">
          <Yarn className="unspool" d="M0 0C2 6 8 7 20 6C37 4.500 46 2 53 14C60 26 72 30 87 30C113 30 112 64 104 72C94 82 51 66 44 82C38 96 100 84 100 100" />
        </div>
        <div className="absolute left-[96.500px] right-[2.8%] top-0 h-12 md:hidden">
          <Yarn className="unspool" d="M0 0C2 95 40 50 70 55C95 60 100 72 100 100" />
        </div>
        <div className="relative pt-12 md:grid md:grid-cols-12 md:items-center md:gap-6 md:pb-28 md:pt-20">
          <div className="relative md:col-span-7 lg:pr-6">
            <YarnBeside x={RIGHT} />
            <h1 className="text-[clamp(3.4rem,9.2vw,7.8rem)] leading-[0.86]">Your idea, tufted into a rug</h1>
            <p className="mt-6 max-w-[34ch] text-xl">Buy one we’ve already made, or send us a picture and we’ll make yours.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row md:max-lg:flex-col md:max-lg:items-start">
              <Link href="/shop" className="btn bg-blue text-paper hover:bg-blue-deep">
                Shop available rugs
              </Link>
              <Link href="/custom-order" className="btn border-2 border-ink bg-paper hover:bg-ink hover:text-paper">
                Request a custom rug
              </Link>
            </div>
          </div>
          <YarnCross from={RIGHT} to={LEFT} />
          {hero && (
            <div className="relative md:col-span-5">
              <YarnBeside d={under(LEFT)} />
              <Link href={`/rugs/${hero.slug}`} className="relative block aspect-[4/5] bg-mist max-md:mx-2">
                <Image src={storage.url(hero.photos[0].key)} alt={`${hero.name}, a hand-tufted rug`} fill sizes="(min-width: 768px) 40vw, 100vw" preload className="object-cover" />
              </Link>
            </div>
          )}
          <YarnCross from={LEFT} to={RIGHT} className="h-24" />
        </div>
      </section>

      <section className="wrap relative" aria-labelledby="ready">
        <Yarn className="max-md:hidden" d="M93 0C93 8 80 9 66 12C44 17 50 38 34 40C10 43 2 52 6 66C10 82 42 72 52 82C58 88 50 94 50 100" />
        <div className="relative md:pb-24 md:pt-10">
          <div className="relative">
            <YarnBeside d={`M${RIGHT} 0C${RIGHT} 45 74 15 74 50C74 85 ${RIGHT} 55 ${RIGHT} 100`} />
            <h2 id="ready" className="text-5xl max-md:max-w-[10ch] md:text-7xl">
              Ready to go home
            </h2>
          </div>
          <YarnCross from={RIGHT} to={LEFT} />
          <div className="grid grid-cols-2 gap-x-4 md:mt-10 md:grid-cols-12 md:gap-x-8 md:gap-y-12">
            {ready.length > 0 && (
              <div className="col-span-2 col-start-1 row-start-1 grid md:hidden">
                <div className="relative">
                  <YarnBeside d={under(RIGHT)} />
                </div>
              </div>
            )}
            {ready.length > 0 && (
              <div className="col-span-2 col-start-1 row-start-2 md:hidden">
                <YarnCross from={RIGHT} to={LEFT} />
              </div>
            )}
            {ready.length > 1 && (
              <div className="relative col-span-2 col-start-1 row-start-3 md:hidden">
                <YarnBeside d={BEHIND_PAIR} />
              </div>
            )}
            {ready.length > 1 && (
              <div className="col-span-2 col-start-1 row-start-4 md:hidden">
                <YarnCross from={RIGHT} to={LEFT} />
              </div>
            )}
            {ready.map((rug, i) => (
              <div key={rug.id} className={`relative bg-paper ${READY_PLACES[i]}`}>
                <RugCard rug={rug} sizes={i ? "(min-width: 768px) 30vw, 50vw" : "(min-width: 768px) 45vw, 100vw"} />
              </div>
            ))}
            <div className="relative col-span-2 self-center max-md:col-start-1 max-md:row-start-5 md:col-span-5 md:col-start-8 md:p-6">
              <YarnBeside x={LEFT} />
              <p className="font-display text-3xl font-extrabold leading-none tracking-tight md:text-4xl">
                {hero || ready.length ? "Each rug is one of one. When it’s sold, it moves to the gallery." : "Every rug has found a home. New ones are on the way."}
              </p>
              <Link href="/shop" className="btn mt-6 bg-blue text-paper hover:bg-blue-deep">
                See the whole shop
              </Link>
            </div>
          </div>
          <YarnCross from={LEFT} to={50} className="h-24" />
        </div>
      </section>

      <section className="bg-ink text-paper" aria-labelledby="custom">
        <div className="wrap relative">
          <Yarn className="max-md:hidden" d="M50 0C50 14 97 6 97 26C97 44 80 42 72 48C64 54 56 40 48 47C40 54 32 40 24 47C14 54 0 44 0 66C0 94 22 86 22 100" />
          <div className="relative md:py-28">
            <YarnCross from={50} to={RIGHT} className="h-20" />
            <div className="relative">
              <YarnBeside x={RIGHT} />
              <h2 id="custom" className="max-w-[12ch] text-5xl md:text-8xl">
                Got a picture in your head?
              </h2>
            </div>
            <YarnCross from={RIGHT} to={LEFT} className="h-20" />
            <ol className="md:mt-44 md:grid md:grid-cols-4 md:gap-8">
              {steps.map(([title, text], i) => (
                <li key={title}>
                  <div className="relative">
                    <YarnBeside x={i % 2 ? RIGHT : LEFT} />
                    <h3 className="text-3xl">{title}</h3>
                    <p className="mt-2 max-w-[30ch]">{text}</p>
                  </div>
                  <YarnCross from={i % 2 ? RIGHT : LEFT} to={i % 2 ? LEFT : RIGHT} />
                </li>
              ))}
            </ol>
            <div className="relative md:mt-12">
              <YarnBeside x={LEFT} />
              <Link href="/custom-order" className="btn bg-paper text-ink hover:bg-blue hover:text-paper">
                Request a custom rug
              </Link>
            </div>
            <YarnCross from={LEFT} to={50} className="h-20" />
          </div>
        </div>
      </section>

      <section className="wrap relative" aria-labelledby="size">
        <Yarn className="max-md:hidden" d="M22 0C22 18 46 4 46.500 38C47 98 97 64 97 100" />
        <div className="relative flex flex-col md:grid md:grid-cols-2 md:items-center md:gap-28 md:py-28">
          <div className="relative max-md:order-4">
            <YarnBeside d={under(LEFT)} />
            <RugInRoom lengthCm={152.4} widthCm={243.84} shape="rectangle" className="relative mx-auto w-full max-w-md bg-paper max-md:w-[calc(100%-1rem)] md:mx-0" />
          </div>
          <YarnCross from={50} to={RIGHT} className="order-1 h-20" />
          <div className="relative max-md:order-2">
            <YarnBeside x={RIGHT} />
            <h2 id="size" className="text-5xl md:text-7xl">
              Will it fit?
            </h2>
            <p className="mt-5 max-w-[42ch] text-lg">This is a 5 × 8 ft rug in a 12 × 12 ft bedroom, drawn to scale. Enter your own room and see how much floor any rug will cover.</p>
            <Link href="/size-guide" className="btn mt-7 border-2 border-ink bg-paper hover:bg-ink hover:text-paper">
              Try your room size
            </Link>
          </div>
          <YarnCross from={RIGHT} to={LEFT} className="order-3 h-16" />
          <YarnCross from={LEFT} to={RIGHT} className="order-5 h-24" />
        </div>
      </section>

      {past.length > 0 && (
        <section className="wrap relative" aria-labelledby="past">
          <Yarn className="max-md:hidden" d="M97 0C97 30 60 8 56 42C52 78 62 92 76 89C90 86 86 72 86 58" />
          <div className="relative pb-16 md:pb-28 md:pt-10">
            <div className="relative">
              <YarnBeside x={RIGHT} />
              <h2 id="past" className="text-5xl md:text-7xl">
                Already on someone’s floor
              </h2>
            </div>
            <YarnCross from={RIGHT} to={LEFT} />
            <div className="relative">
              <YarnBeside d={BEHIND_PAIR} />
              <div className="relative grid grid-cols-2 gap-4 md:mt-10 md:grid-cols-12 md:gap-8">
                {past.map((rug, i) => (
                  <div key={rug.id} className={`bg-paper ${i ? "md:col-span-4 md:col-start-9" : "md:col-span-5 md:col-start-2"}`}>
                    <RugCard rug={rug} sizes="(min-width: 768px) 40vw, 50vw" />
                  </div>
                ))}
              </div>
            </div>
            <div className="relative pt-10">
              <YarnBeside d={`M${RIGHT} 0C${RIGHT} 70 88 110 72 100C60 92 62 62 74 66`} />
              <Link href="/gallery" className="btn relative border-2 border-ink bg-paper hover:bg-ink hover:text-paper">
                See past work
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
