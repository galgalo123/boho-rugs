import { describe, expect, test } from "vitest";
import { blocks, DRAFTS, isUnfinished } from "@/lib/content";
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

  test("drafts that need facts from the owner cannot go live as they are", () => {
    for (const page of ["about", "faq"] as const) expect(isUnfinished(DRAFTS[page])).toBe(true);
    // The policies are agreed, so they are complete.
    expect(isUnfinished(DRAFTS.policies)).toBe(false);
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
