import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { noSidewaysScroll, signIn } from "./helpers";

const film = (page: Page, name: RegExp) => page.getByRole("img", { name });
const at = (page: Page, name: RegExp) => film(page, name).evaluate((el) => Number(el.style.getPropertyValue("--at")));

test("the steps play by themselves as you reach them, with nothing to press", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(10);
  await expect(page.getByRole("main").getByRole("button")).toHaveCount(0);
  await expect(page.getByRole("main").locator("input")).toHaveCount(0);
  for (const name of [/filling the outline/, /shaved level/]) {
    expect(await at(page, name)).toBe(0);
    await film(page, name).scrollIntoViewIfNeeded();
    await expect.poll(() => at(page, name)).toBe(1);
  }
  await expect(page.getByText("After", { exact: true })).toBeVisible();

  // It plays again the next time it comes back.
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(300);
  await film(page, /filling the outline/).scrollIntoViewIfNeeded();
  await expect.poll(() => at(page, /filling the outline/)).toBeLessThan(0.9);
});

test("with less motion asked for, every step shows how it ends", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about");
  await film(page, /filling the outline/).scrollIntoViewIfNeeded();
  await expect.poll(() => at(page, /filling the outline/)).toBe(1);
});

test("the shop and custom orders are one press away, at the top and the end", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("main").getByRole("link", { name: "Request a custom rug" })).toHaveCount(2);
  await page.getByRole("main").getByRole("link", { name: "Shop available rugs" }).first().click();
  await expect(page).toHaveURL(/\/shop$/);
});

test("the About page is usable by everyone, and follows the owner’s own headings", async ({ page }) => {
  await page.goto("/about");
  await expect(film(page, /filling the outline/)).toBeAttached();
  expect((await new AxeBuilder({ page }).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" ")}`)).toEqual([]);

  await signIn(page);
  await page.goto("/admin/settings");
  const about = await page.getByLabel("About you").inputValue();
  await page.getByLabel("About you").fill("Hello.\n\n# How I tuft\nBy hand.\n\n# Tufting\nWith a gun.\n\n# Where I work\nNairobi.");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  await page.goto("/about");
  await expect(film(page, /filling the outline/)).toHaveCount(1);
  await expect(film(page, /projected/)).toHaveCount(0);
  await expect(page.getByText("Nairobi.")).toBeVisible();
  await noSidewaysScroll(page);

  await page.goto("/admin/settings");
  await page.getByLabel("About you").fill(about);
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
});
