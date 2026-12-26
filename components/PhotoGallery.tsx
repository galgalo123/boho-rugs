"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";

type Photo = { src: string; alt: string };

/** A row of photos that swipes. Reports which one is in view. */
function useStrip() {
  const strip = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(0);
  return {
    shown,
    go: (i: number, behavior: ScrollBehavior = "auto") => strip.current?.scrollTo({ left: i * strip.current.clientWidth, behavior }),
    props: {
      ref: strip,
      onScroll: () => {
        const el = strip.current;
        if (el?.clientWidth) setShown(Math.round(el.scrollLeft / el.clientWidth));
      },
      className: "flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
    },
  };
}

const roundButton = "grid size-12 cursor-pointer place-items-center rounded-full bg-paper text-ink hover:bg-blue hover:text-paper aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:hover:bg-paper aria-disabled:hover:text-ink";

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
      <path d={back ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
}

export function PhotoGallery({ name, photos }: { name: string; photos: Photo[] }) {
  const page = useStrip();
  const full = useStrip();
  const dialog = useRef<HTMLDialogElement>(null);
  const many = photos.length > 1;

  // Stays in place at either end, so the keyboard never loses its spot.
  const step = (by: number) => full.go(Math.min(photos.length - 1, Math.max(0, full.shown + by)));

  function open(i: number) {
    dialog.current?.showModal();
    full.go(i);
  }
  function onKeyDown(event: KeyboardEvent) {
    const by = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!by) return;
    event.preventDefault();
    step(by);
  }

  return (
    <div>
      <div className="aspect-[4/5] bg-mist">
        <div {...page.props}>
          {photos.map((photo, i) => (
            <button key={photo.src} type="button" aria-label={`Open photo ${i + 1} full screen`} onClick={() => open(i)} className="relative w-full shrink-0 cursor-zoom-in snap-center focus-visible:-outline-offset-4">
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 768px) 55vw, 100vw" loading={i ? "lazy" : "eager"} className="object-cover" />
            </button>
          ))}
        </div>
      </div>
      {many && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {photos.map((photo, i) => (
            <button
              key={photo.src}
              type="button"
              aria-label={`Show photo ${i + 1} of ${photos.length}`}
              aria-pressed={i === page.shown}
              onClick={() => page.go(i)}
              className="relative aspect-square cursor-pointer outline-offset-2 aria-pressed:outline-3 aria-pressed:outline-blue"
            >
              <Image src={photo.src} alt="" fill sizes="160px" className="object-cover" />
            </button>
          ))}
        </div>
      )}

      <dialog ref={dialog} aria-label={`Photos of ${name}`} onKeyDown={onKeyDown} className="h-dvh max-h-none w-dvw max-w-none flex-col bg-ink text-paper open:flex">
        <div className="flex items-center justify-between p-3 pl-5">
          <p aria-live="polite" className="font-semibold">
            {full.shown + 1} of {photos.length}
          </p>
          <button type="button" onClick={() => dialog.current?.close()} className="btn cursor-pointer bg-paper text-ink hover:bg-blue hover:text-paper">
            Close
          </button>
        </div>
        <div className="min-h-0 flex-1">
          <div {...full.props}>
            {photos.map((photo) => (
              <div key={photo.src} className="relative w-full shrink-0 snap-center">
                <Image src={photo.src} alt={photo.alt} fill sizes="100vw" className="object-contain" />
              </div>
            ))}
          </div>
        </div>
        {many && (
          <div className="flex justify-between p-4">
            <button type="button" aria-label="Previous photo" aria-disabled={full.shown === 0} onClick={() => step(-1)} className={roundButton}>
              <Arrow back />
            </button>
            <button type="button" aria-label="Next photo" aria-disabled={full.shown === photos.length - 1} onClick={() => step(1)} className={roundButton}>
              <Arrow />
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
}
