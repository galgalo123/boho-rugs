import { getDb } from "@/db/client";
import { settings } from "@/db/schema";
import { DRAFTS, isUnfinished, type PageText } from "./content";
import { BUSINESS_WHATSAPP } from "./whatsapp";

export type Settings = { whatsappNumber: string; about: string; care: string; faq: string; policies: string };

const pick = (s: Settings): Settings => ({ whatsappNumber: s.whatsappNumber, about: s.about, care: s.care, faq: s.faq, policies: s.policies });

/** Our own text stands in for a page the owner hasn’t written, unless it still has gaps only they can fill. */
const orOurs = (page: PageText, text: string) => (text.trim() || isUnfinished(DRAFTS[page]) ? text : DRAFTS[page]);

export async function getSettings(): Promise<Settings> {
  const db = await getDb();
  const [row] = await db.select().from(settings);
  const saved = row ? pick(row) : { whatsappNumber: BUSINESS_WHATSAPP, about: "", care: "", faq: "", policies: "" };
  return { ...saved, about: orOurs("about", saved.about), care: orOurs("care", saved.care), faq: orOurs("faq", saved.faq), policies: orOurs("policies", saved.policies) };
}

export async function saveSettings(s: Settings): Promise<void> {
  const db = await getDb();
  await db.insert(settings).values({ id: 1, ...pick(s) }).onConflictDoUpdate({ target: settings.id, set: pick(s) });
}
