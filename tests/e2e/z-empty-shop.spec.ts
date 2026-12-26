import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

// Runs last, because it sells every rug.
test("an empty shop invites a custom order and the home page still works", async ({ page }) => {
  test.setTimeout(120_000);
  await signIn(page);
  for (const show of ["for_sale", "reserved"]) {
    await page.goto(`/admin?show=${show}`);
    const buttons = page.getByRole("button", { name: /^Mark .* as sold$/ });
    for (let left = await buttons.count(); left > 0; left--) {
      await buttons.first().click();
      await expect(buttons).toHaveCount(left - 1);
    }
  }
  await page.goto("/shop");
  await expect(page.getByRole("main").getByRole("article")).toHaveCount(0);
  await expect(page.getByText("Every rug has found a home")).toBeVisible();
  await expect(page.getByRole("main").getByRole("link", { name: "Request a custom rug" }).first()).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("main").getByText("Every rug has found a home")).toBeVisible();
});
