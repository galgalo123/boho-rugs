import { getDb } from "@/db/client";
import { settings } from "@/db/schema";
import { BUSINESS_WHATSAPP } from "./whatsapp";

export type Settings = { whatsappNumber: string; about: string; care: string; faq: string; policies: string };

const pick = (s: Settings): Settings => ({ whatsappNumber: s.whatsappNumber, about: s.about, care: s.care, faq: s.faq, policies: s.policies });

export async function getSettings(): Promise<Settings> {
  const db = await getDb();
  const [row] = await db.select().from(settings);
  return row ? pick(row) : { whatsappNumber: BUSINESS_WHATSAPP, about: "", care: "", faq: "", policies: "" };
}

export async function saveSettings(s: Settings): Promise<void> {
  const db = await getDb();
  await db.insert(settings).values({ id: 1, ...pick(s) }).onConflictDoUpdate({ target: settings.id, set: pick(s) });
}
