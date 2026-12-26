"use client";

import Image from "next/image";
import { useState } from "react";

export function PhotoGallery({ photos }: { photos: { src: string; alt: string }[] }) {
  const [shown, setShown] = useState(0);
  return (
    <div>
      <div className="relative aspect-[4/5] bg-mist">
        <Image key={photos[shown].src} src={photos[shown].src} alt={photos[shown].alt} fill sizes="(min-width: 768px) 55vw, 100vw" loading="eager" className="object-cover" />
      </div>
      <div className="mt-3 grid grid-cols-4 gap-3">
        {photos.map((p, i) => (
          <button key={p.src} type="button" aria-label={`Show photo ${i + 1} of ${photos.length}`} aria-pressed={i === shown} onClick={() => setShown(i)} className="relative aspect-square cursor-pointer outline-offset-2 aria-pressed:outline-3 aria-pressed:outline-blue">
            <Image src={p.src} alt="" fill sizes="160px" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
