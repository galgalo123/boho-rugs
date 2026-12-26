import Image from "next/image";
import Link from "next/link";
import { RugCard } from "@/components/RugCard";
import { RugInRoom } from "@/components/RugInRoom";
import { Yarn, YarnFromLogo } from "@/components/Yarn";
import { homeRugs } from "@/lib/home";
import { galleryRugs, shopRugs } from "@/lib/public";
import { storage } from "@/lib/storage";

/** Where the three rugs sit on a wide screen. */
const READY_PLACES = ["col-span-2 md:col-span-6", "md:col-span-4 md:col-start-9 md:mt-28 md:self-start", "md:col-span-4 md:col-start-2"];

const steps = [
  ["Send your idea", "A photo, a sketch or a screenshot. Add the size and colours you’d like."],
  ["Get your price", "Every design is different, so we price each rug ourselves and give you a finish date."],
  ["We tuft it", "Work starts once you’ve paid a deposit. You’ll see progress as it grows."],
  ["Roll it out", "See the finished rug first, pay the balance, and we’ll send it to you."],
] as const;

// Waits for the current details, as the layout above explains.
export const instant = false;

export default async function Home() {
  const { hero, ready, past } = homeRugs(...(await Promise.all([shopRugs(), galleryRugs()])));
  return (
    <>
      <section className="wrap relative">
        <YarnFromLogo />
        <div className="absolute inset-y-0 left-[96.500px] right-[7%] md:left-[116.500px]">
          <Yarn className="unspool max-md:hidden" d="M0 0C2 6 8 7 20 6C37 4.500 46 2 53 14C60 26 72 30 87 30C113 30 112 64 104 72C94 82 51 66 44 82C38 96 100 84 100 100" />
          <Yarn className="unspool md:hidden" d="M0 0C2 3.500 20 2.500 60 2.500C106 2.500 109 12 109 34C109 60 108 80 105 90C103 96 100 96 100 100" />
        </div>
        <div className="relative grid gap-10 pb-16 pt-12 md:grid-cols-12 md:items-center md:gap-6 md:pb-28 md:pt-20">
          <div className="md:col-span-7 lg:pr-6">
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
          {hero && (
            <Link href={`/rugs/${hero.slug}`} className="relative block aspect-[4/5] bg-mist md:col-span-5">
              <Image src={storage.url(hero.photos[0].key)} alt={`${hero.name}, a hand-tufted rug`} fill sizes="(min-width: 768px) 40vw, 100vw" preload className="object-cover" />
            </Link>
          )}
        </div>
      </section>

      <section className="wrap relative" aria-labelledby="ready">
        <Yarn className="max-md:hidden" d="M93 0C93 8 80 9 66 12C44 17 50 38 34 40C10 43 2 52 6 66C10 82 42 72 52 82C58 88 50 94 50 100" />
        <Yarn className="md:hidden" d="M93 0C93 1.500 98.500 1 98.500 4V20C98.500 36 2 30 1 48C0 66 98.500 60 98.500 78V92C98.500 97 50 95 50 100" />
        <div className="relative pb-24 pt-10">
          <h2 id="ready" className="text-5xl md:text-7xl">
            Ready to go home
          </h2>
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-12 md:gap-x-8">
            {ready.map((rug, i) => (
              <div key={rug.id} className={`bg-paper ${READY_PLACES[i]}`}>
                <RugCard rug={rug} sizes={i ? "(min-width: 768px) 30vw, 50vw" : "(min-width: 768px) 45vw, 100vw"} />
              </div>
            ))}
            <div className="col-span-2 self-center max-md:bg-paper md:col-span-5 md:col-start-8 md:p-6">
              <p className="font-display text-3xl font-extrabold leading-none tracking-tight md:text-4xl">
                {hero || ready.length ? "Each rug is one of one. When it’s sold, it moves to the gallery." : "Every rug has found a home. New ones are on the way."}
              </p>
              <Link href="/shop" className="btn mt-6 bg-blue text-paper hover:bg-blue-deep">
                See the whole shop
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-ink text-paper" aria-labelledby="custom">
        <div className="wrap relative">
          <Yarn className="max-md:hidden" d="M50 0C50 14 97 6 97 26C97 44 80 42 72 48C64 54 56 40 48 47C40 54 32 40 24 47C14 54 0 44 0 66C0 94 22 86 22 100" />
          <Yarn className="md:hidden" d="M50 0C50 3 98 2 98 10C98 23 60 21.500 34 22.500C10 23.500 3 26 3 34V84C3 96 22 94 22 100" />
          <div className="relative py-20 md:py-28">
            <h2 id="custom" className="max-w-[12ch] text-5xl md:text-8xl">
              Got a picture in your head?
            </h2>
            <ol className="mt-20 grid gap-10 pl-10 md:mt-44 md:grid-cols-4 md:gap-8 md:pl-0">
              {steps.map(([title, text]) => (
                <li key={title}>
                  <h3 className="text-3xl">{title}</h3>
                  <p className="mt-2 max-w-[30ch]">{text}</p>
                </li>
              ))}
            </ol>
            <Link href="/custom-order" className="btn ml-10 mt-12 bg-paper text-ink hover:bg-blue hover:text-paper md:ml-0">
              Request a custom rug
            </Link>
          </div>
        </div>
      </section>

      <section className="wrap relative" aria-labelledby="size">
        <Yarn className="max-md:hidden" d="M22 0C22 18 46 4 46.500 38C47 98 97 64 97 100" />
        <Yarn className="md:hidden" d="M22 0C22 6 99 2 99 14V80C99 92 97 94 97 100" />
        <div className="relative grid items-center gap-10 py-20 md:grid-cols-2 md:gap-28 md:py-28">
          <RugInRoom lengthCm={152.4} widthCm={243.84} shape="rectangle" className="w-full max-w-md bg-paper max-md:order-2" />
          <div className="max-md:bg-paper">
            <h2 id="size" className="text-5xl md:text-7xl">
              Will it fit?
            </h2>
            <p className="mt-5 max-w-[42ch] text-lg">This is a 5 × 8 ft rug in a 12 × 12 ft bedroom, drawn to scale. Enter your own room and see how much floor any rug will cover.</p>
            <Link href="/size-guide" className="btn mt-7 border-2 border-ink bg-paper hover:bg-ink hover:text-paper">
              Try your room size
            </Link>
          </div>
        </div>
      </section>

      {past.length > 0 && (
        <section className="wrap relative" aria-labelledby="past">
          <Yarn className="max-md:hidden" d="M97 0C97 30 60 8 56 42C52 78 62 92 76 89C90 86 86 72 86 58" />
          <Yarn className="md:hidden" d="M97 0C97 12 98.500 30 98.500 60V72C98.500 94 82 98 64 90" />
          <div className="relative pb-28 pt-10">
            <h2 id="past" className="text-5xl md:text-7xl">
              Already on someone’s floor
            </h2>
            <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-12 md:gap-8">
              {past.map((rug, i) => (
                <div key={rug.id} className={`bg-paper ${i ? "md:col-span-4 md:col-start-9" : "md:col-span-5 md:col-start-2"}`}>
                  <RugCard rug={rug} sizes="(min-width: 768px) 40vw, 50vw" />
                </div>
              ))}
            </div>
            <Link href="/gallery" className="btn mt-10 border-2 border-ink bg-paper hover:bg-ink hover:text-paper">
              See past work
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
