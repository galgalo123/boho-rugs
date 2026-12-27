import { expect, test, type Page } from "@playwright/test";
import sharp from "sharp";

const picture = async (name: string, background: string) => ({
  name,
  mimeType: "image/jpeg",
  buffer: await sharp({ create: { width: 2600, height: 1800, channels: 3, background } }).jpeg().toBuffer(),
});
const threePictures = () => Promise.all([picture("one.jpg", "#c33"), picture("two.jpg", "#3c3"), picture("three.jpg", "#33c")]);

const photos = (page: Page) => page.getByRole("list", { name: "Photos of this rug" }).getByRole("listitem");
const rug = (page: Page, name: string) => page.getByRole("listitem").filter({ has: page.getByRole("link", { name, exact: true }) });
const show = (page: Page, filter: string) => page.getByRole("navigation", { name: "Show" }).getByRole("link", { name: filter }).click();
const noSidewaysScroll = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);

async function addRug(page: Page, name: string) {
  await page.getByRole("link", { name: "Add a rug" }).click();
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Price").fill("12,000");
  await page.getByLabel("Length").fill("5");
  await page.getByLabel("Width").fill("8");
  await page.getByRole("button", { name: "Save and add photos" }).click();
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/admin");
  await page.getByLabel("Password").fill(process.env.E2E_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Your rugs" })).toBeVisible();
});

test("add a rug with three photos, choose the cover, then mark it sold and undo", async ({ page }) => {
  await noSidewaysScroll(page);
  await addRug(page, "Test Sunrise");
  await noSidewaysScroll(page);

  // Big phone photos are shrunk on the phone before they are sent.
  const sent = page.waitForRequest("**/api/admin/photos");
  await page.getByLabel("Add photos").setInputFiles(await threePictures());
  expect(Number((await (await sent).allHeaders())["content-length"])).toBeLessThan(2_000_000);

  await expect(photos(page)).toHaveCount(3);
  await expect(photos(page).nth(0)).toContainText("Cover");
  const second = await photos(page).nth(1).getByRole("img").getAttribute("src");
  await photos(page).nth(1).getByRole("button", { name: "Make cover" }).click();
  await expect(photos(page).nth(0).getByRole("img")).toHaveAttribute("src", second!);

  await page.reload();
  await expect(photos(page)).toHaveCount(3);
  await expect(photos(page).nth(0).getByRole("img")).toHaveAttribute("src", second!);

  await page.getByRole("link", { name: "Rugs", exact: true }).click();
  await expect(rug(page, "Test Sunrise")).toContainText("KES 12,000");
  await expect(rug(page, "Test Sunrise")).toContainText("5 × 8 ft");
  await rug(page, "Test Sunrise").getByRole("button", { name: "Mark Test Sunrise as sold" }).click();
  await expect(page.getByRole("status")).toContainText("Test Sunrise moved to Past work");
  await expect(rug(page, "Test Sunrise")).toHaveCount(0);
  await show(page, "Past work");
  await expect(rug(page, "Test Sunrise")).toBeVisible();

  await show(page, "For sale");
  await rug(page, "Eight Ball").getByRole("button", { name: "Mark Eight Ball as sold" }).click();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(rug(page, "Eight Ball")).toBeVisible();
});

test("a missing width is explained beside it and nothing else is lost", async ({ page }) => {
  await page.getByRole("link", { name: "Add a rug" }).click();
  await page.getByLabel("Name").fill("Half Done");
  await page.getByLabel("Price").fill("9500");
  await page.getByRole("radio", { name: "cm" }).check();
  await page.getByLabel("Length").fill("160");
  await page.getByLabel("Shape").selectOption("runner");
  await page.getByLabel("Description").fill("Soft and blue");
  await page.getByText("Reserved", { exact: true }).click();
  await page.getByLabel("Show on home page").check();
  await page.getByRole("button", { name: "Save and add photos" }).click();

  await expect(page.getByLabel("Width")).toHaveAccessibleDescription("Enter a size.");
  await expect(page.getByLabel("Width")).toBeFocused();
  await expect(page.getByLabel("Name")).toHaveValue("Half Done");
  await expect(page.getByLabel("Price")).toHaveValue("9500");
  await expect(page.getByRole("radio", { name: "cm" })).toBeChecked();
  await expect(page.getByLabel("Length")).toHaveValue("160");
  await expect(page.getByLabel("Shape")).toHaveValue("runner");
  await expect(page.getByLabel("Description")).toHaveValue("Soft and blue");
  await expect(page.getByLabel("Reserved")).toBeChecked();
  await expect(page.getByLabel("Show on home page")).toBeChecked();
});

test("one failed upload keeps the others and can be tried again", async ({ page }) => {
  await addRug(page, "Bad Signal");
  let request = 0;
  await page.route("**/api/admin/photos", (route) => (++request === 2 ? route.abort("connectionreset") : route.continue()));
  await page.getByLabel("Add photos").setInputFiles(await threePictures());
  await expect(photos(page)).toHaveCount(2);
  await expect(page.getByRole("main").getByRole("alert")).toContainText("two.jpg");
  await page.getByRole("button", { name: "Try two.jpg again" }).click();
  await expect(photos(page)).toHaveCount(3);
  await expect(page.getByRole("button", { name: /again/ })).toHaveCount(0);
});

test("a file that is not a photo is explained and does not stop the rest", async ({ page }) => {
  await addRug(page, "Mixed Bag");
  await page.getByLabel("Add photos").setInputFiles([
    { name: "IMG_1.HEIC", mimeType: "image/heic", buffer: Buffer.from("not readable here") },
    await picture("good.jpg", "#c33"),
  ]);
  await expect(photos(page)).toHaveCount(1);
  await expect(page.getByRole("main").getByRole("alert")).toContainText("iPhone photo");
  await photos(page).nth(0).getByRole("button", { name: "Remove" }).click();
  await expect(photos(page)).toHaveCount(0);
});

test("editing keeps what was saved, and changing the unit converts the size", async ({ page }) => {
  await rug(page, "Eight Ball").getByRole("link", { name: "Eight Ball" }).click();
  await expect(page.getByLabel("Across")).toHaveValue("3");
  await expect(page.getByLabel("Width")).toHaveCount(0);
  await page.getByRole("radio", { name: "cm" }).check();
  await expect(page.getByLabel("Across")).toHaveValue("91.44");
  await page.getByLabel("Price").fill("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  await page.getByRole("link", { name: "Rugs", exact: true }).click();
  await expect(rug(page, "Eight Ball")).toContainText("Ask for price");
  await expect(rug(page, "Eight Ball")).toContainText("3 ft round");
});

test("deleting asks first and names the rug", async ({ page }) => {
  await rug(page, "Low Sun").getByRole("link", { name: "Low Sun" }).click();
  await page.getByRole("button", { name: "Delete this rug" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Delete Low Sun?");
  await dialog.getByRole("button", { name: "Keep it" }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Delete this rug" }).click();
  await dialog.getByRole("button", { name: "Delete Low Sun" }).click();
  await expect(page.getByRole("status")).toContainText("Low Sun was deleted");
  await expect(rug(page, "Low Sun")).toHaveCount(0);
});

test("settings are checked and saved", async ({ page }) => {
  await page.getByRole("link", { name: "Settings" }).click();
  await expect(page.getByLabel("WhatsApp number")).toHaveValue("+254 110 671 507");
  await page.getByLabel("WhatsApp number").fill("123");
  await page.getByLabel("About you").fill("I tuft rugs.");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByLabel("WhatsApp number")).toHaveAccessibleDescription(/WhatsApp number/);
  await expect(page.getByLabel("About you")).toHaveValue("I tuft rugs.");
  await page.getByLabel("WhatsApp number").fill("0712 345 678");
  await page.getByRole("button", { name: "Save settings" }).click();
  await expect(page.getByRole("status")).toContainText("Saved");
  await page.reload();
  await expect(page.getByLabel("WhatsApp number")).toHaveValue("0712 345 678");
  await expect(page.getByLabel("About you")).toHaveValue("I tuft rugs.");
  await noSidewaysScroll(page);
});

test("strangers are sent to the sign-in page from every admin page", async ({ page, browser }) => {
  const href = await rug(page, "Deep End").getByRole("link", { name: "Deep End" }).getAttribute("href");
  const stranger = await browser.newPage();
  for (const path of ["/admin", "/admin/rugs/new", "/admin/orders", "/admin/orders/new", "/admin/orders/00000000-0000-4000-8000-000000000000", "/admin/settings", href!]) {
    await stranger.goto(`http://localhost:3002${path}`);
    await expect(stranger).toHaveURL(/\/admin\/login$/);
  }
  await stranger.close();
});

test("pictures of each admin page, to look at", async ({ page }) => {
  test.skip(!process.env.SHOTS, "Only when asked for");
  const shot = (name: string) => page.screenshot({ path: `test-results/shots/${name}.png`, fullPage: true });
  await page.waitForLoadState("networkidle");
  await shot("list");
  await rug(page, "Brick Phone").getByRole("link", { name: "Brick Phone" }).click();
  await expect(photos(page)).toHaveCount(3);
  await page.waitForLoadState("networkidle");
  await shot("edit");
  await page.getByRole("link", { name: "Settings" }).click();
  await expect(page.getByLabel("WhatsApp number")).toBeVisible();
  await shot("settings");
});

test("a rug marked sold stays sold when its page is opened again and saved", async ({ page }) => {
  await addRug(page, "Stays Sold");
  await page.getByRole("link", { name: "Rugs", exact: true }).click();
  await rug(page, "Stays Sold").getByRole("button", { name: "Mark Stays Sold as sold" }).click();
  await expect(page.getByRole("status")).toContainText("moved to Past work");
  await show(page, "Past work");
  await page.getByRole("link", { name: "Stays Sold", exact: true }).click();
  await expect(page.getByRole("radio", { name: "Past work" })).toBeChecked();
  await page.getByLabel("Description").fill("Went to a good home.");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Saved", { exact: false }).first()).toBeVisible();
  await page.goto("/admin?show=past_work");
  await expect(rug(page, "Stays Sold")).toBeVisible();
});

test("an old copy of a rug's page on another device cannot undo a sale", async ({ page, context }) => {
  await addRug(page, "Two Devices");
  const other = await context.newPage();
  await other.goto(page.url());
  await page.getByRole("link", { name: "Rugs", exact: true }).click();
  await rug(page, "Two Devices").getByRole("button", { name: "Mark Two Devices as sold" }).click();
  await expect(page.getByRole("status")).toContainText("moved to Past work");

  await other.getByLabel("Description").fill("Typed on the other phone");
  await other.getByRole("button", { name: "Save changes" }).click();
  await expect(other.getByText("changed somewhere else")).toBeVisible();
  await expect(other.getByLabel("Description")).toHaveValue("Typed on the other phone");
  await page.goto("/admin?show=past_work");
  await expect(rug(page, "Two Devices")).toBeVisible();
});

test("adding a second rug starts with an empty form", async ({ page }) => {
  await addRug(page, "First Of Two");
  await page.getByRole("link", { name: "Rugs", exact: true }).click();
  await page.getByRole("link", { name: "Add a rug" }).click();
  await expect(page.getByLabel("Name")).toHaveValue("");
  await expect(page.getByLabel("Length")).toHaveValue("");
});

test("a save that fails on a weak connection keeps everything typed", async ({ page }) => {
  await page.getByRole("link", { name: "Add a rug" }).click();
  await page.getByLabel("Name").fill("Weak Signal");
  await page.getByLabel("Length").fill("5");
  await page.getByLabel("Width").fill("8");
  await page.route("**/admin/rugs/new", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  await page.getByRole("button", { name: "Save and add photos" }).click();
  await expect(page.getByText("That didn’t save")).toBeVisible();
  await expect(page.getByLabel("Name")).toHaveValue("Weak Signal");
  await page.unroute("**/admin/rugs/new");
  await page.getByRole("button", { name: "Save and add photos" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Weak Signal" })).toBeVisible();
});

test("a button that fails on a weak connection explains, and can be tried again", async ({ page }) => {
  await addRug(page, "Patchy Signal");
  await page.getByRole("link", { name: "Rugs", exact: true }).click();
  const cut = (url: URL) => url.pathname === "/admin";
  await page.route(cut, (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  await rug(page, "Patchy Signal").getByRole("button", { name: "Mark Patchy Signal as sold" }).click();
  await expect(page.getByRole("heading", { name: "That didn’t load" })).toBeVisible();
  await page.unroute(cut);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(rug(page, "Patchy Signal")).toBeVisible();
});

test("saving twice in a row works", async ({ page }) => {
  await addRug(page, "Saved Twice");
  for (const words of ["First go.", "Second go."]) {
    await page.getByLabel("Description").fill(words);
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Saved", { exact: true })).toBeVisible();
  }
  await page.reload();
  await expect(page.getByLabel("Description")).toHaveValue("Second go.");
});
