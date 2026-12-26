import { getDb } from "@/db/client";
import { settings } from "@/db/schema";
import { DRAFTS } from "./content";
import { BUSINESS_WHATSAPP } from "./whatsapp";

export type Settings = { whatsappNumber: string; about: string; care: string; faq: string; policies: string };

const pick = (s: Settings): Settings => ({ whatsappNumber: s.whatsappNumber, about: s.about, care: s.care, faq: s.faq, policies: s.policies });

/** The agreed policies show until the owner writes their own, so customers can always read the deposit rules. */
export async function getSettings(): Promise<Settings> {
  const db = await getDb();
  const [row] = await db.select().from(settings);
  const saved = row ? pick(row) : { whatsappNumber: BUSINESS_WHATSAPP, about: "", care: "", faq: "", policies: "" };
  return { ...saved, policies: saved.policies.trim() ? saved.policies : DRAFTS.policies };
}

export async function saveSettings(s: Settings): Promise<void> {
  const db = await getDb();
  await db.insert(settings).values({ id: 1, ...pick(s) }).onConflictDoUpdate({ target: settings.id, set: pick(s) });
}
