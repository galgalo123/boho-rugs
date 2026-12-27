import { expect, test, type Page } from "@playwright/test";
import { noSidewaysScroll, signIn } from "./helpers";

const PHONE = { width: 375, height: 812 };
const PC = { width: 1280, height: 800 };
const PAGES = ["/", "/shop", "/rugs/big-grin", "/gallery", "/custom-order", "/size-guide", "/about", "/care", "/faq", "/policies"];

const jump = (page: Page, top: number) => page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top);
const bar = (page: Page) => page.locator("header").first();
/** How far down the screen the top bar reaches. Nothing when it is out of sight. */
const reach = (page: Page) => bar(page).evaluate((el) => Math.max(0, Math.round(el.getBoundingClientRect().bottom)));

for (const [name, size] of [["phone", PHONE], ["PC", PC]] as const) {
  test(`one small scroll up brings the top bar back anywhere, on a ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    for (const path of PAGES) {
      await page.goto(path);
      await page.mouse.move(size.width / 2, size.height / 2);
      const end = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      for (const top of [Math.round(end / 2), end]) {
        await jump(page, 0);
        await jump(page, top);
        await expect.poll(() => reach(page), `${path} hides it on the way down`).toBe(0);
        await page.mouse.wheel(0, -100);
        await expect.poll(() => reach(page), `${path} brings it back at ${top}`).toBe(64);
        await page.mouse.wheel(0, 60);
        await expect.poll(() => reach(page), `${path} hides it again`).toBe(0);
      }
      await noSidewaysScroll(page);
    }
  });
}

test("the menu opens from the middle of a page, and leaves you where you were", async ({ page }) => {
  await page.goto("/care");
  await jump(page, 3000);
  await page.mouse.wheel(0, -100);
  await expect.poll(() => reach(page)).toBe(64);
  const before = await page.evaluate(() => scrollY);
  await page.getByRole("button", { name: "Menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect.poll(async () => Math.round((await menu.boundingBox())!.height)).toBe(812);
  await menu.getByRole("button", { name: "Close" }).click();
  expect(await page.evaluate(() => scrollY)).toBe(before);
});

test("at the top of the page the bar is full size, with the thread joined to the logo", async ({ page }) => {
  await page.goto("/care");
  const logo = bar(page).getByRole("img", { name: "Boho Rugs" });
  const look = async () => ({ bar: await reach(page), logo: Math.round((await logo.boundingBox())!.width) });
  expect(await look()).toEqual({ bar: 116, logo: 92 });
  await jump(page, 2000);
  await page.mouse.wheel(0, -100);
  await expect.poll(look).toEqual({ bar: 64, logo: 48 });
  await jump(page, 0);
  await expect.poll(look).toEqual({ bar: 116, logo: 92 });
});

test("the bar moves nothing on the page, and arrives at once for people who asked for less motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/policies");
  const height = () => page.evaluate(() => document.documentElement.scrollHeight);
  const before = await height();
  await jump(page, 2000);
  await page.mouse.wheel(0, -100);
  await expect.poll(() => reach(page)).toBe(64);
  expect(await height()).toBe(before);
  expect(await bar(page).evaluate((el) => parseFloat(getComputedStyle(el).transitionDuration))).toBe(0);
});

test("with a keyboard, the bar comes to you and never hides what you are on", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize(PC);
  for (const path of ["/", "/shop", "/faq", "/policies"]) {
    await page.goto(path);
    await page.locator("footer li a").last().focus();
    for (let i = 0; i < 60; i++) {
      await page.keyboard.press("Shift+Tab");
      await page.waitForTimeout(30);
      const at = await page.evaluate(() => {
        const el = document.activeElement!;
        if (el.closest("header")) return "bar";
        const [box, top] = [el.getBoundingClientRect(), document.querySelector("header")!.getBoundingClientRect()];
        return box.bottom > top.bottom ? "clear" : `${el.textContent} is behind the bar`;
      });
      if (at === "bar") break;
      expect(at, path).toBe("clear");
    }
    expect(await reach(page)).toBeGreaterThan(40);
    // Moving along the bar leaves the page where it is.
    const before = await page.evaluate(() => scrollY);
    expect(before, path).toBeGreaterThan(0);
    for (let i = 0; i < 4; i++) await page.keyboard.press("Shift+Tab");
    expect(await page.evaluate(() => scrollY), path).toBe(before);
  }
  // From the very end, one more Tab offers a way back up.
  await page.goto("/policies");
  await page.locator("footer li a").last().focus();
  await page.keyboard.press("Tab");
  const back = page.getByRole("link", { name: "Back to the menu" });
  await expect(back).toBeFocused();
  await expect(back).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
});

test("every page can be opened from the top bar, on every width", async ({ page }) => {
  const names = ["Shop", "Gallery", "Custom order", "Size guide", "About", "Rug care", "Questions", "Policies"];
  for (const width of [320, 768, 1023, 1024, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/shop");
    await noSidewaysScroll(page);
    if (width < 1024) await page.getByRole("button", { name: "Menu" }).click();
    const links = page.getByRole("navigation", { name: "Main" }).getByRole("link");
    await expect(links).toHaveText(names);
    const rows = new Set(await links.evaluateAll((all) => all.map((el) => [el.getBoundingClientRect().height, el.scrollWidth > el.clientWidth].join())));
    expect(rows.size, `one line each at ${width}`).toBe(1);
  }
});

for (const path of ["/care", "/policies"]) {
  test(`parts of ${path} can be reached from the list and back again, clear of the bar`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    const tiles = page.getByRole("navigation", { name: "Jump to" }).getByRole("link");
    const last = (await tiles.count()) - 1;
    for (const i of [0, last]) {
      const title = (await tiles.nth(i).textContent())!;
      await tiles.nth(i).click();
      const heading = page.getByRole("heading", { level: 2, name: title });
      await expect(heading).toBeInViewport({ ratio: 1 });
      expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(await reach(page));
      await page.getByRole("region", { name: title }).getByRole("link", { name: "Back to the list" }).click();
      await expect(tiles.first()).toBeInViewport({ ratio: 1 });
      await expect.poll(async () => (await tiles.first().boundingBox())!.y >= (await reach(page))).toBe(true);
    }
  });
}

test("trying a common size shows the room below the bar", async ({ page }) => {
  await page.goto("/size-guide");
  await page.getByRole("button", { name: "Try 4 × 6 ft" }).click();
  const title = page.getByRole("heading", { level: 1 });
  await expect(title).toBeInViewport({ ratio: 1 });
  await expect.poll(async () => (await title.boundingBox())!.y >= (await reach(page))).toBe(true);

  // Half way down, the drawing stays below the bar instead of behind it.
  await jump(page, 700);
  await page.mouse.wheel(0, -100);
  await expect.poll(() => reach(page)).toBe(64);
  await expect.poll(async () => Math.round((await page.locator("[data-room]").boundingBox())!.y)).toBe(64);
});

test("the owner can save from anywhere on a long form, and the admin menu comes back too", async ({ page }) => {
  await signIn(page);
  for (const path of ["/admin/settings", "/admin/rugs/new"]) {
    await page.goto(path);
    await expect(page.getByRole("button", { name: /^Save/ })).toBeInViewport({ ratio: 1 });
    await jump(page, 600);
    await page.mouse.wheel(0, -100);
    await expect.poll(() => reach(page)).toBeGreaterThan(40);
    await expect(page.getByRole("button", { name: /^Save/ })).toBeInViewport({ ratio: 1 });
  }
});
