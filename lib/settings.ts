import { createHash } from "node:crypto";
import { getDb } from "@/db/client";
import { settings } from "@/db/schema";
import { DRAFTS, isUnfinished, type PageText } from "./content";
import { BUSINESS_WHATSAPP } from "./whatsapp";

export type Settings = { whatsappNumber: string; about: string; care: string; faq: string; policies: string };

const pick = (s: Settings): Settings => ({ whatsappNumber: s.whatsappNumber, about: s.about, care: s.care, faq: s.faq, policies: s.policies });

// Fingerprints of our earlier drafts. Saving Settings used to store a copy of them, which then hid every improvement.
const OLD_DRAFTS = [
  "bb7b3693d1d5a9d6519b360ef66388b5eaa50afe8f58f1e7077badbc9ea41637", // about
  "f8e24b6b022f5d47fd7a5d8eb397432770ab14beee6549e1066f63f65e7f5ee0", // care
  "7dcc103c461ac64320bb24c2acbd4ed042000fd7d5d1b1e026b77599cdddbb56", // policies
  "ecdc87acfd52e0cf392dc7463ef58e8d7da3bb8c592538202169e4da9b1d4777", // questions
];
const tidy = (text: string) => text.replace(/\r\n/g, "\n").trim();
const isOldDraft = (text: string) => OLD_DRAFTS.includes(createHash("sha256").update(tidy(text)).digest("hex"));

// A line of ours the owner kept in their own Questions, from when the balance was due before delivery.
const OLD_BALANCE = "You see the finished rug, then pay the balance before we send it.";
const NEW_BALANCE = "We show you the finished rug before we send it, and you pay the balance when it arrives.";

/** Our own text stands in for a page the owner hasn’t written or changed, unless it still has gaps only they can fill. */
const orOurs = (page: PageText, text: string) => ((text.trim() && !isOldDraft(text)) || isUnfinished(DRAFTS[page]) ? text : DRAFTS[page]);

/** An unchanged draft is stored as nothing, so the page keeps up when we improve the draft. */
const ownWords = (page: PageText, text: string) => (tidy(text) === tidy(DRAFTS[page]) ? "" : text);

/** The texts as visitors should see them. */
export const readable = (saved: Settings): Settings => ({
  ...saved,
  about: orOurs("about", saved.about),
  care: orOurs("care", saved.care),
  faq: orOurs("faq", saved.faq).replace(OLD_BALANCE, NEW_BALANCE),
  policies: orOurs("policies", saved.policies),
});

export async function getSettings(): Promise<Settings> {
  const db = await getDb();
  const [row] = await db.select().from(settings);
  return readable(row ? pick(row) : { whatsappNumber: BUSINESS_WHATSAPP, about: "", care: "", faq: "", policies: "" });
}

export async function saveSettings(s: Settings): Promise<void> {
  const db = await getDb();
  const words = { ...pick(s), about: ownWords("about", s.about), care: ownWords("care", s.care), faq: ownWords("faq", s.faq), policies: ownWords("policies", s.policies) };
  await db.insert(settings).values({ id: 1, ...words }).onConflictDoUpdate({ target: settings.id, set: words });
}
