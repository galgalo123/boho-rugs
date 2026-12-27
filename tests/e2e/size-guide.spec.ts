import { expect, test } from "@playwright/test";
import { noSidewaysScroll } from "./helpers";

test("a rug page opens the guide with that rug's size", async ({ page }) => {
  await page.goto("/rugs/melted-checker");
  await page.getByRole("link", { name: "See it in your room" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Size guide" })).toBeVisible();
  await expect(page.getByLabel("Rug length")).toHaveValue("5");
  await expect(page.getByLabel("Rug width")).toHaveValue("8");
  // 40 of 144 square feet, with 2 ft and 3.5 ft left on each side.
  await expect(page.getByRole("status")).toContainText("Covers 28% of the floor");
  await expect(page.getByRole("status")).toContainText("2 ft of floor on the left and right");
  await expect(page.getByRole("status")).toContainText("3.5 ft at the top and bottom");
  await noSidewaysScroll(page);
});

test("rooms, sizes and units can be changed", async ({ page }) => {
  await page.goto("/size-guide");
  await page.getByText("Living room", { exact: true }).click();
  await expect(page.getByLabel("Room length")).toHaveValue("14");
  await page.getByLabel("Room length").fill("5");
  await page.getByLabel("Room width").fill("5");
  await expect(page.getByRole("status")).toContainText("too big for this room");
  await page.getByRole("button", { name: "Try 2 × 3 ft" }).click();
  await expect(page.getByLabel("Rug length")).toHaveValue("2");
  await expect(page.getByRole("status")).toContainText("Covers 24%");

  await page.getByRole("button", { name: "cm", exact: true }).click();
  await expect(page.getByLabel("Room width")).toHaveValue("152.4");
  await expect(page.getByRole("status")).toContainText("cm of floor");

  await page.getByLabel("Rug width").fill("");
  await expect(page.getByLabel("Rug width")).toHaveAccessibleDescription("Enter a size.");
  await page.getByLabel("Shape").selectOption("round");
  await expect(page.getByLabel("Rug width")).toHaveCount(0);
  await expect(page.getByLabel("Rug, across")).toBeVisible();
});

test("nonsense in the link falls back to a normal size", async ({ page }) => {
  await page.goto("/size-guide?length=-4&width=abc&shape=blob");
  await expect(page.getByLabel("Rug length")).toHaveValue("4");
  await expect(page.getByRole("status")).toContainText("Covers 17%");
  await expect(page.getByText("The biggest custom rug we can make is 4.6 × 6.2 ft.")).toBeVisible();
});
