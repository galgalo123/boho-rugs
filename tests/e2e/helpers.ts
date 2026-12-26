import { expect, type Page } from "@playwright/test";

export async function signIn(page: Page) {
  await page.goto("/admin/login");
  await page.getByLabel("Password").fill(process.env.E2E_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Your rugs" })).toBeVisible();
}

export async function addRug(page: Page, name: string, { price = "12,000", status = "For sale" } = {}) {
  await page.goto("/admin/rugs/new");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Price").fill(price);
  await page.getByLabel("Length").fill("5");
  await page.getByLabel("Width").fill("8");
  await page.getByText(status, { exact: true }).click();
  await page.getByRole("button", { name: "Save and add photos" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
}

export const noSidewaysScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
