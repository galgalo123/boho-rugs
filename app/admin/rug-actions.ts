"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { readRugForm, readSettingsForm, type Errors, type RugField } from "@/lib/forms";
import { createRug, deleteRug, getById, markSold, removePhoto, setCover, updateRug, updateUnchangedRug, versionOf } from "@/lib/rugs";
import { saveSettings } from "@/lib/settings";
import { storage } from "@/lib/storage";

export type FormState<Field extends string> = { errors: Errors<Field>; saved: boolean; problem?: string; version?: string };

/** Makes every page show the change. */
const changed = () => revalidatePath("/", "layout");

/** The record is already gone, so a file that fails to delete only wastes a little space. */
async function removeFiles(keys: string[]): Promise<void> {
  const results = await Promise.allSettled(keys.map((key) => storage.remove(key)));
  for (const result of results) if (result.status === "rejected") console.error(result.reason);
}

export async function saveNewRug(_previous: FormState<RugField>, form: FormData): Promise<FormState<RugField>> {
  await requireOwner();
  const result = readRugForm(form);
  if (!result.ok) return { errors: result.errors, saved: false };
  const { id } = await createRug(result.input);
  changed();
  redirect(`/admin/rugs/${id}?new=1`);
}

export async function saveRug(id: string, _previous: FormState<RugField>, form: FormData): Promise<FormState<RugField>> {
  await requireOwner();
  const result = readRugForm(form);
  if (!result.ok) return { errors: result.errors, saved: false };
  if (!(await getById(id))) return { errors: {}, saved: false, problem: "This rug was deleted, so it can’t be saved." };
  const rug = await updateUnchangedRug(id, result.input, String(form.get("version")));
  if (!rug) return { errors: {}, saved: false, problem: "This rug was changed somewhere else, so this didn’t save. Copy anything you typed, then refresh this page." };
  changed();
  return { errors: {}, saved: true, version: versionOf(rug) };
}

export async function sellRug(id: string): Promise<void> {
  await requireOwner();
  const rug = await getById(id);
  if (!rug || (rug.status !== "for_sale" && rug.status !== "reserved")) redirect("/admin");
  await markSold(id);
  changed();
  redirect(`/admin?show=${rug.status}&sold=${id}`);
}

export async function undoSale(id: string, before: string): Promise<void> {
  await requireOwner();
  const status = before === "reserved" ? "reserved" : "for_sale";
  const rug = await getById(id);
  if (rug?.status === "past_work") await updateRug(id, { ...rug, status });
  changed();
  redirect(`/admin?show=${status}`);
}

export async function removeRug(id: string): Promise<void> {
  await requireOwner();
  const rug = await getById(id);
  if (!rug) redirect("/admin");
  await removeFiles(await deleteRug(id));
  changed();
  redirect(`/admin?${new URLSearchParams({ show: rug.status, deleted: rug.name })}`);
}

export async function removeRugPhoto(photoId: string): Promise<void> {
  await requireOwner();
  const key = await removePhoto(photoId);
  if (key) await removeFiles([key]);
  changed();
}

export async function makeCover(photoId: string): Promise<void> {
  await requireOwner();
  await setCover(photoId);
  changed();
}

export async function saveSettingsForm(_previous: FormState<"whatsappNumber">, form: FormData): Promise<FormState<"whatsappNumber">> {
  await requireOwner();
  const result = readSettingsForm(form);
  if (!result.ok) return { errors: result.errors, saved: false };
  await saveSettings(result.settings);
  changed();
  return { errors: {}, saved: true };
}
