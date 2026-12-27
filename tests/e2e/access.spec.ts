import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { noSidewaysScroll, signIn } from "./helpers";

const PUBLIC = ["/", "/shop", "/rugs/big-grin", "/rugs/puddle", "/rugs/big-grin/buy", "/gallery", "/custom-order", "/size-guide", "/about", "/care", "/faq", "/policies", "/nope", "/admin/login"];
const ADMIN = ["/admin", "/admin/rugs/new", "/admin/orders", "/admin/orders/new", "/admin/settings"];

// Contrast, image descriptions, labels and headings, by the same rules accessibility checkers use.
test("every page can be used by everyone, and fits small phones", async ({ page }) => {
  test.setTimeout(180_000);
  // Stops the opening animation, which would otherwise be measured half way.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 640 });
  const found: string[] = [];
  const check = async (path: string) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await noSidewaysScroll(page);
    const { violations } = await new AxeBuilder({ page }).analyze();
    found.push(...violations.map((v) => `${path}: ${v.id} (${v.nodes.length}) ${v.nodes[0].html.slice(0, 140)}`));
  };
  for (const path of PUBLIC) await check(path);
  await signIn(page);
  for (const path of ADMIN) await check(path);
  await page.goto("/admin");
  await check((await page.getByRole("link", { name: "Brick Phone" }).getAttribute("href"))!);
  expect(found).toEqual([]);
});

test("everything on a page can be reached and seen with the keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/", "/shop", "/rugs/big-grin", "/size-guide", "/custom-order", "/rugs/big-grin/buy"]) {
    await page.goto(path);
    const reached = new Set<string>();
    let hidden = "";
    for (let i = 0; i < 120; i++) {
      await page.keyboard.press("Tab");
      const at = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        if (!el || el === document.body || el.tagName.includes("-")) return null;
        const box = el.getBoundingClientRect();
        const around = el.parentElement!;
        const outlined = [el, around].some((e) => getComputedStyle(e).outlineStyle !== "none") || el.matches(".sr-only");
        return { key: `${el.tagName} ${el.getAttribute("aria-label")} ${el.id} ${el.textContent?.trim().slice(0, 40)} ${Math.round(box.x)} ${Math.round(box.y + window.scrollY)}`, seen: outlined && box.width > 0 };
      });
      if (!at || reached.has(at.key)) break;
      reached.add(at.key);
      if (!at.seen) hidden ||= at.key;
    }
    expect(hidden, `${path} shows where you are`).toBe("");
    expect(reached.size, path).toBeGreaterThan(8);
  }
});
