import { describe, expect, test } from "vitest";
import { blocks, depositExample, DRAFTS, isUnfinished, labelled, plain, questions, reminderDays, sections } from "@/lib/content";
import { homeRugs } from "@/lib/home";
import type { Rug } from "@/lib/rugs";

describe("page text", () => {
  test("becomes headings, paragraphs and lists", () => {
    expect(blocks("# Care\nVacuum it.\nGently.\n\n- one\n- two\r\n\r\nBye")).toEqual([
      { kind: "heading", text: "Care" },
      { kind: "paragraph", text: "Vacuum it.\nGently." },
      { kind: "list", items: ["one", "two"] },
      { kind: "paragraph", text: "Bye" },
    ]);
    expect(blocks("  \n ")).toEqual([]);
  });

  test("with a gap in [brackets] is unfinished", () => {
    expect(isUnfinished("We are in [your town].")).toBe(true);
    expect(isUnfinished("We are in Nairobi.")).toBe(false);
    expect(isUnfinished("  ")).toBe(true);
  });

  test("our own drafts are ready to show", () => {
    for (const page of ["about", "care", "faq", "policies"] as const) expect(isUnfinished(DRAFTS[page])).toBe(false);
  });

  test("splits into parts with their own links", () => {
    const { intro, sections: parts } = sections("Hello.\n# Don’t rub\nOne.\n# Don’t rub\n- two");
    expect(intro).toEqual([{ kind: "paragraph", text: "Hello." }]);
    expect(parts.map((p) => p.id)).toEqual(["dont-rub", "dont-rub-2"]);
    expect(parts[1].blocks).toEqual([{ kind: "list", items: ["two"] }]);
  });

  test("a question with a gap in its answer is kept apart", () => {
    const { answered, open } = questions("# Ready?\nYes.\n# How long?\nAbout [how many] days.\n# [Another]\nHm.\n# Empty?");
    expect(answered.map((q) => q.title)).toEqual(["Ready?"]);
    expect(open.map((q) => q.title)).toEqual(["How long?", "Empty?"]);
  });

  test("the interactive parts follow the words, and step aside when the words change", () => {
    const marks = sections(DRAFTS.care).sections.flatMap((s) => labelled(s.blocks) ?? []);
    expect(marks.map(([name]) => name)).toEqual(["Mud", "Oil or grease", "Tea or coffee", "Pet accidents"]);
    expect(labelled(blocks("- Mud: scrape it\n- just blot"))).toBeNull();
    expect(depositExample(DRAFTS.policies)).toEqual({ percent: 50, price: 12000, delivery: 500 });
    expect(depositExample("You pay a deposit.")).toBeNull();
    const waits = sections(DRAFTS.policies).sections.map((s) => reminderDays(plain(s.blocks))).filter(Boolean);
    expect(waits).toEqual([[3, 7, 14]]);
    expect(reminderDays("We remind you after 3 days.")).toBeNull();
  });
});

describe("choosing rugs for the home page", () => {
  const rug = (name: string, over: Partial<Rug> = {}) => ({ name, status: "for_sale", featured: false, photos: [{ id: name }], ...over }) as Rug;
  const names = (list: Rug[]) => list.map((r) => r.name);

  test("ticked rugs come first, and the big photo needs a photo", () => {
    const { hero, ready, past } = homeRugs([rug("a"), rug("b", { featured: true, photos: [] }), rug("c", { featured: true }), rug("d"), rug("e")], [rug("x"), rug("y", { featured: true }), rug("z")]);
    expect(hero?.name).toBe("c");
    expect(names(ready)).toEqual(["b", "a", "d"]);
    expect(names(past)).toEqual(["y", "x"]);
  });

  test("reserved rugs only fill gaps", () => {
    const { hero, ready } = homeRugs([rug("held", { status: "reserved", featured: true }), rug("free")], []);
    expect(hero?.name).toBe("free");
    expect(names(ready)).toEqual(["held"]);
  });

  test("an empty shop has no big photo", () => {
    expect(homeRugs([], [])).toEqual({ hero: undefined, ready: [], past: [] });
  });
});
