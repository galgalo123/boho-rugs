import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeleteRug } from "@/components/DeleteRug";
import { PhotoUploader } from "@/components/PhotoUploader";
import { RugForm } from "@/components/RugForm";
import { requireOwner } from "@/lib/auth";
import { getById, versionOf } from "@/lib/rugs";
import { storage } from "@/lib/storage";
import { removeRug, saveRug } from "../../../rug-actions";

export const metadata: Metadata = { title: "Edit rug" };

export default async function EditRugPage({ params, searchParams }: PageProps<"/admin/rugs/[id]">) {
  await requireOwner();
  const rug = await getById((await params).id);
  if (!rug) notFound();
  const isNew = "new" in (await searchParams);
  const { photos, ...details } = rug;

  return (
    <>
      <h1 className="break-words text-4xl md:text-5xl">{rug.name}</h1>
      {isNew && <p className="mt-3">The details are saved. Now add some photos.</p>}
      <div className="mt-8">
        <PhotoUploader rugId={rug.id} name={rug.name} saved={photos.map((p) => ({ id: p.id, url: storage.url(p.key) }))} />
      </div>
      <h2 className="mb-6 mt-12 border-t-2 border-ink pt-8 text-2xl">Details</h2>
      <RugForm rug={details} version={versionOf(rug)} button="Save changes" save={saveRug.bind(null, rug.id)} />
      <div className="mt-12 border-t border-rule pt-6">
        <DeleteRug name={rug.name} remove={removeRug.bind(null, rug.id)} />
      </div>
    </>
  );
}
