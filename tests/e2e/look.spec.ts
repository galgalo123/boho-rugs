import { test } from "@playwright/test";

const PAGES = { home: "/", shop: "/shop", rug: "/rugs/big-grin", gallery: "/gallery", custom: "/custom-order", missing: "/nope", guide: "/size-guide", about: "/about", care: "/care", policies: "/policies", questions: "/faq" };

// Takes pictures of the pages for a person to look at. Run with SHOTS=1.
for (const [size, viewport] of Object.entries({ phone: { width: 375, height: 812 }, laptop: { width: 1280, height: 800 } })) {
  test(`pictures at ${size} size`, async ({ page }) => {
    test.skip(!process.env.SHOTS, "Only when asked for");
    await page.setViewportSize(viewport);
    for (const [name, path] of Object.entries(PAGES)) {
      await page.goto(path);
      // Lazy photos load as they scroll into view.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 400) {
          window.scrollTo({ top: y, behavior: "instant" });
          await new Promise((r) => setTimeout(r, 80));
        }
        window.scrollTo({ top: 0, behavior: "instant" });
      });
      await page.waitForLoadState("networkidle");
      await page.screenshot({ path: `test-results/shots/${size}-${name}.png`, fullPage: true });
    }
  });
}
