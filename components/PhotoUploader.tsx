"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { makeCover, removeRugPhoto } from "@/app/admin/rug-actions";
import { shrinkPhoto } from "@/lib/shrink";

type Photo = { id: string; url: string };
type Upload = { id: string; file: File; problem?: string };

const DROPPED = "The connection dropped.";
const TIMEOUT_MS = 120_000;

/** A random id. crypto.randomUUID is missing when a phone opens the preview over plain http. */
function newId(): string {
  const hex = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4}).(.{3}).(.{3})(.{12})$/, "$1-$2-4$3-8$4-$5");
}

/** The upload keeps its id when tried again, so a photo that did arrive is not added twice. */
async function send(rugId: string, uploadId: string, file: File): Promise<Photo> {
  const body = new FormData();
  body.set("rugId", rugId);
  body.set("uploadId", uploadId);
  body.set("file", await shrinkPhoto(file), file.name);
  let response: Response;
  try {
    response = await fetch("/api/admin/photos", { method: "POST", body, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    throw new Error(DROPPED);
  }
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) throw new Error(result?.error ? `${result.error}.` : "The photo could not be saved.");
  return { id: result.id, url: result.url };
}

const action = "min-h-11 cursor-pointer rounded-lg font-bold underline underline-offset-4 hover:text-blue disabled:opacity-50";

export function PhotoUploader({ rugId, name, saved }: { rugId: string; name: string; saved: Photo[] }) {
  const router = useRouter();
  const [photos, setPhotos] = useState(saved);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [changing, setChanging] = useState(false);
  const [problem, setProblem] = useState("");
  const queue = useRef(Promise.resolve());

  const waiting = uploads.filter((u) => !u.problem);
  const failed = uploads.filter((u) => u.problem);
  const uploading = waiting.length > 0;

  useEffect(() => {
    if (!uploading) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [uploading]);

  /** One at a time, so a weak connection is not split between photos. */
  function enqueue(upload: Upload) {
    queue.current = queue.current.then(async () => {
      try {
        const photo = await send(rugId, upload.id, upload.file);
        setPhotos((list) => [...list, photo]);
        setUploads((list) => list.filter((u) => u.id !== upload.id));
        router.refresh();
      } catch (error) {
        const reason = error instanceof Error ? error.message : DROPPED;
        setUploads((list) => list.map((u) => (u.id === upload.id ? { ...u, problem: reason } : u)));
      }
    });
  }

  function choose(files: FileList | null) {
    const added = [...(files ?? [])].map((file) => ({ id: newId(), file }));
    setUploads((list) => [...list, ...added]);
    added.forEach(enqueue);
  }

  function retry(upload: Upload) {
    setUploads((list) => list.map((u) => (u.id === upload.id ? { id: u.id, file: u.file } : u)));
    enqueue(upload);
  }

  async function change(save: () => Promise<void>, show: (list: Photo[]) => Photo[]) {
    setChanging(true);
    setProblem("");
    try {
      await save();
      setPhotos(show);
    } catch {
      setProblem("That change didn’t save. Check your connection, then try again.");
    }
    setChanging(false);
  }

  return (
    <section aria-labelledby="photos-title">
      <h2 id="photos-title" className="text-2xl">
        Photos
      </h2>
      <p className="mt-2 text-soft">The cover shows first in the shop. Add the whole rug, a close-up, and one in a room.</p>

      <ul aria-label="Photos of this rug" className="mt-4 grid grid-cols-2 gap-x-4 gap-y-5 empty:hidden sm:grid-cols-3">
        {photos.map((photo, i) => (
          <li key={photo.id}>
            <div className="relative aspect-[4/5] overflow-hidden bg-mist">
              <Image src={photo.url} alt={`${name}, photo ${i + 1}`} fill sizes="(min-width: 640px) 240px, 45vw" className="object-cover" />
              {i === 0 && <span className="absolute left-0 top-3 bg-ink px-3 py-1 font-bold text-paper">Cover</span>}
            </div>
            <div className="mt-1 flex flex-wrap justify-between gap-x-3">
              {i > 0 && (
                <button
                  type="button"
                  disabled={changing || uploading}
                  onClick={() => change(() => makeCover(photo.id), (list) => [photo, ...list.filter((p) => p.id !== photo.id)])}
                  className={action}
                >
                  Make cover
                </button>
              )}
              <button type="button" disabled={changing} onClick={() => change(() => removeRugPhoto(photo.id), (list) => list.filter((p) => p.id !== photo.id))} className={action}>
                Remove<span className="sr-only"> photo {i + 1}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>

      {failed.map((upload) => (
        <div key={upload.id} role="alert" className="mt-4 border-l-4 border-yarn pl-4">
          <p className="break-words">
            <b>{upload.file.name}</b> wasn’t added. {upload.problem}
          </p>
          <div className="flex gap-6">
            <button type="button" onClick={() => retry(upload)} className={action}>
              Try <span className="sr-only">{upload.file.name} </span>again
            </button>
            <button type="button" onClick={() => setUploads((list) => list.filter((u) => u.id !== upload.id))} className={action}>
              Skip it
            </button>
          </div>
        </div>
      ))}
      {problem && (
        <p role="alert" className="mt-4 border-l-4 border-yarn pl-4 font-semibold">
          {problem}
        </p>
      )}
      <p aria-live="polite" className="mt-4 font-semibold empty:hidden">
        {uploading ? `Adding ${waiting.length} ${waiting.length === 1 ? "photo" : "photos"}. Keep this page open.` : ""}
      </p>

      <label className="btn relative mt-4 cursor-pointer border-2 border-ink hover:bg-ink hover:text-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-blue max-sm:w-full">
        Add photos
        {/* Naming these types makes an iPhone hand over a JPEG instead of its own format. */}
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            choose(event.target.files);
            event.target.value = "";
          }}
          className="sr-only"
        />
      </label>
    </section>
  );
}
