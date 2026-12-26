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
      <p className="mb-8 mt-3 text-soft">Start a line with # to make it a heading, or with - to make a list. Each draft is only a starting point, so read it and make it yours.</p>
      <SettingsForm settings={await getSettings()} />
    </>
  );
}
