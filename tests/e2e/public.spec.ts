import { expect, test, type Page } from "@playwright/test";
import { addRug, noSidewaysScroll, signIn } from "./helpers";

const card = (page: Page, name: string) => page.getByRole("main").getByRole("article").filter({ has: page.getByRole("link", { name, exact: true }) });
const message = async (page: Page, button: string) => {
  const href = await page.getByRole("main").getByRole("link", { name: button }).getAttribute("href");
  return { number: new URL(href!).pathname, text: new URL(href!).searchParams.get("text")! };
};

test("a rug the owner adds is in the shop, and moves to the gallery when sold", async ({ page }) => {
  await signIn(page);
  await addRug(page, "Fresh Rug");
  await page.goto("/shop");
  await expect(card(page, "Fresh Rug")).toContainText("KES 12,000");
  await page.goto("/admin");
  await page.getByRole("button", { name: "Mark Fresh Rug as sold" }).click();
  await expect(page.getByRole("status")).toContainText("moved to Past work");
  await page.goto("/shop");
  await expect(card(page, "Fresh Rug")).toHaveCount(0);
  await page.goto("/gallery");
  await expect(card(page, "Fresh Rug")).toBeVisible();
  await expect(card(page, "Fresh Rug")).not.toContainText("KES");
});

test("switching to cm changes every size and is remembered", async ({ page }) => {
  await page.goto("/shop");
  await expect(card(page, "Melted Checker")).toContainText("5 × 8 ft");
  await page.getByRole("button", { name: "cm" }).click();
  await expect(card(page, "Melted Checker")).toContainText("152 × 244 cm");
  await expect(page.getByRole("main").getByText(/\d ft( round)?$/)).toHaveCount(0);
  await page.reload();
  await expect(card(page, "Melted Checker")).toContainText("152 × 244 cm");
});

test("the WhatsApp button names the rug, its size and its page, and uses the number in Settings", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/settings");
  await page.getByLabel("WhatsApp number").fill("0712 345 678");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  await page.goto("/rugs/melted-checker");
  const { number, text } = await message(page, "Order on WhatsApp");
  expect(number).toBe("/254712345678");
  expect(text).toContain("Melted Checker");
  expect(text).toContain("5 × 8 ft");
  expect(text).toContain("KES 24,000");
  expect(text).toContain("http://localhost:3002/rugs/melted-checker");
});

test("a reserved rug says so and cannot be ordered", async ({ page }) => {
  await page.goto("/shop");
  await expect(card(page, "Puddle")).toContainText("Reserved");
  await page.goto("/rugs/puddle");
  await expect(page.getByText("Someone has reserved this rug")).toBeVisible();
  await expect(page.getByRole("link", { name: "Order on WhatsApp" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Request something like this" })).toBeVisible();
});

test("an old link to a sold rug still works", async ({ page }) => {
  await page.goto("/rugs/night-garden");
  await expect(page.getByText("Sold", { exact: true })).toBeVisible();
  expect((await message(page, "Request something like this")).text).toContain("Night Garden");
});

test("a hidden rug and a made-up link show the friendly page", async ({ page }) => {
  await signIn(page);
  await addRug(page, "Secret Rug", { status: "Hidden" });
  for (const path of ["/rugs/secret-rug", "/rugs/nothing-here", "/nothing-here"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "We can’t find that page" })).toBeVisible();
    await expect(page.getByText("Secret Rug")).toHaveCount(0);
  }
});

test("a rug with no photo, no price and a very long name still looks complete", async ({ page }) => {
  const name = "Supercalifragilisticexpialidocious Midnight Garden Of A Thousand Tiny Flowers";
  await signIn(page);
  await addRug(page, name, { price: "" });
  for (const path of ["/", "/shop"]) {
    await page.goto(path);
    await noSidewaysScroll(page);
  }
  await expect(card(page, name)).toContainText("Ask for price");
  await expect(card(page, name)).toContainText("Photo coming soon");
  await card(page, name).getByRole("link").click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(page.getByRole("main").getByText("Photo coming soon").first()).toBeVisible();
  await noSidewaysScroll(page);
  expect((await message(page, "Ask on WhatsApp")).text).toContain(name);
});

test("photos can be swiped and opened full screen", async ({ page }) => {
  await page.goto("/rugs/melted-checker");
  await page.getByRole("button", { name: "Show photo 2 of 3" }).click();
  await expect(page.getByRole("button", { name: "Show photo 2 of 3" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Open photo 2 full screen" }).click();
  const dialog = page.getByRole("dialog", { name: "Photos of Melted Checker" });
  await expect(dialog).toContainText("2 of 3");
  await dialog.getByRole("button", { name: "Next photo" }).click();
  await expect(dialog).toContainText("3 of 3");
  await page.keyboard.press("ArrowLeft");
  await expect(dialog).toContainText("2 of 3");
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
});

test("a custom order opens WhatsApp with the questions we need answered", async ({ page }) => {
  await page.goto("/custom-order");
  const { text } = await message(page, "Start on WhatsApp");
  for (const part of ["Size", "Colours", "Budget", "Needed by", "photos"]) expect(text).toContain(part);
  await noSidewaysScroll(page);
});

test("information pages show the owner's text, and nothing unfinished", async ({ page }) => {
  await page.goto("/faq");
  await expect(page.getByText("still being written")).toBeVisible();

  await signIn(page);
  await page.goto("/admin/settings");
  await page.getByLabel("Rug care").fill("# Every week\n\nVacuum it.\n\n- Blot spills\n- <b>Never</b> bleach");
  await page.getByLabel("Questions and answers").fill("");
  await page.getByRole("button", { name: "Use our draft for Questions and answers" }).click();
  await expect(page.getByLabel("Questions and answers")).toHaveValue(/How long does it take/);
  await expect(page.getByText("Questions and answers isn’t on the site yet")).toBeVisible();
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");

  await page.goto("/care");
  await expect(page.getByRole("heading", { name: "Every week" })).toBeVisible();
  await expect(page.getByRole("main").getByRole("listitem").nth(1)).toHaveText("<b>Never</b> bleach");
  await page.goto("/faq");
  await expect(page.getByText("still being written")).toBeVisible();
  await expect(page.getByRole("main")).not.toContainText("[");
});

test("every page has its own title and a sharing picture, and search engines are kept out of the admin", async ({ page, request }) => {
  const titles = new Set<string>();
  for (const path of ["/", "/shop", "/gallery", "/custom-order", "/about", "/care", "/faq", "/policies", "/rugs/melted-checker"]) {
    await page.goto(path);
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /^http/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    titles.add(await page.title());
  }
  expect(titles.size).toBe(9);
  await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /melted-checker/);

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/rugs/melted-checker</loc>");
  expect(sitemap).not.toContain("secret-rug");
  expect(sitemap).not.toContain("admin");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /admin");
});

test("every page links to our Instagram and TikTok", async ({ page }) => {
  for (const path of ["/", "/shop", "/rugs/big-grin"]) {
    await page.goto(path);
    const follow = page.getByRole("list", { name: "Follow us" });
    await expect(follow.getByRole("link", { name: "Instagram" })).toHaveAttribute("href", "https://www.instagram.com/bohorugs.ke/");
    await expect(follow.getByRole("link", { name: "TikTok" })).toHaveAttribute("href", "https://www.tiktok.com/@bohorugs.ke");
  }
});

test("on a phone the menu slides in from the side, and closes in every usual way", async ({ page }) => {
  await page.goto("/");
  const open = page.getByRole("button", { name: "Menu" });
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeHidden();

  await open.click();
  await expect(menu).toBeVisible();
  await expect.poll(async () => Math.round((await menu.boundingBox())!.x + (await menu.boundingBox())!.width)).toBe(375);
  const box = (await menu.boundingBox())!;
  expect(box.x).toBeGreaterThan(40); // The page still shows beside it.
  expect(box.height).toBe(812);

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(open).toBeFocused();

  await open.click();
  await menu.getByRole("button", { name: "Close" }).click();
  await expect(menu).toBeHidden();

  await open.click();
  await expect(menu).toBeVisible();
  await page.waitForTimeout(400);
  await page.mouse.click(15, 500);
  await expect(menu).toBeHidden();

  await open.click();
  await menu.getByRole("link", { name: "Gallery" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Gallery" })).toBeVisible();
  await expect(menu).toBeHidden();
});

test("the thread on the home page is unbroken from the logo to the end on a phone", async ({ page }) => {
  for (const width of [320, 375, 430]) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Already on someone’s floor" })).toBeAttached();
    const ends = await page.evaluate(() =>
      [...document.querySelectorAll<SVGPathElement>("main svg path[vector-effect]")]
        .filter((path) => path.getBoundingClientRect().height > 0)
        .map((path) => {
          const at = (length: number) => {
            const p = path.getPointAtLength(length).matrixTransform(path.getScreenCTM()!);
            return { x: p.x, y: p.y + scrollY };
          };
          return { start: at(0), end: at(path.getTotalLength()) };
        })
        .sort((a, b) => a.start.y - b.start.y),
    );
    expect(ends.length).toBeGreaterThan(20);
    const breaks = ends.slice(1).filter(({ start }, i) => Math.hypot(start.x - ends[i].end.x, start.y - ends[i].end.y) > 3);
    expect(breaks, `at ${width}`).toEqual([]);
    await noSidewaysScroll(page);
  }
});

test("our agreed policies show until the owner writes their own", async ({ page }) => {
  await page.goto("/policies");
  for (const words of ["50% of the rug’s price", "14 days", "you get all your money back"]) await expect(page.getByRole("main")).toContainText(words);
});
