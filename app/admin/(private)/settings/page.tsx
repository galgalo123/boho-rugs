import type { Metadata } from "next";
import { SettingsForm } from "@/components/SettingsForm";
import { requireOwner } from "@/lib/auth";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  await requireOwner();
  return (
    <>
      <h1 className="text-4xl md:text-5xl">Settings</h1>
      <p className="mb-8 mt-3 text-soft">Leave a blank line between paragraphs. Pages you haven’t written yet can stay empty.</p>
      <SettingsForm settings={await getSettings()} />
    </>
  );
}
