import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { addRug, noSidewaysScroll, signIn } from "./helpers";

const slugOf = (name: string) => name.toLowerCase().replaceAll(" ", "-");
const heading = (page: Page, name: string) => expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
const open = (page: Page, title: string) => page.getByRole("main").getByRole("link", { name: title, exact: true }).click();

/** Looks the page over by the rules accessibility checkers use, on a small phone. */
async function lookOver(page: Page) {
  const size = page.viewportSize()!;
  await page.setViewportSize({ width: 320, height: 640 });
  await noSidewaysScroll(page);
  // The title arrives just after the page, and colours are only judged once buttons have finished changing.
  await expect(page).toHaveTitle(/./);
  await page.evaluate(() => Promise.allSettled(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished)));
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${page.url()}: ${v.id} ${v.nodes[0].html.slice(0, 140)}`)).toEqual([]);
  await page.setViewportSize(size);
}
const shot = async (page: Page, name: string) => {
  if (!process.env.SHOTS) return;
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: `test-results/shots/phone-${name}.png`, fullPage: true });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.screenshot({ path: `test-results/shots/laptop-${name}.png`, fullPage: true });
  await page.setViewportSize({ width: 375, height: 812 });
};

async function fillCheckout(page: Page, name: string, phone: string) {
  await page.goto(`/rugs/${slugOf(name)}`);
  await page.getByRole("link", { name: "Buy now" }).click();
  await heading(page, `Buy ${name}`);
  await page.getByLabel("Your name").fill("Amina Test");
  await page.getByLabel("M-Pesa number").fill(phone);
  await page.getByLabel("Where should we deliver?").fill("Kilimani, Nairobi");
}

test("buying a rug: held while paying, sold once paid, then sent after the delivery fee", async ({ page, browser }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await signIn(page);
  await addRug(page, "Buy Me");
  const buyer = await (await browser.newContext({ viewport: { width: 375, height: 812 }, reducedMotion: "reduce", baseURL: "http://localhost:3002" })).newPage();
  const other = await (await browser.newContext({ viewport: { width: 375, height: 812 }, baseURL: "http://localhost:3002" })).newPage();
  await buyer.goto("/rugs/buy-me");
  await shot(buyer, "rug-buy-now");

  // The other person has the form open too, and is slower.
  await fillCheckout(other, "Buy Me", "0711000001");
  await fillCheckout(buyer, "Buy Me", "123");
  await buyer.getByRole("button", { name: "Pay KES 12,000 with M-Pesa" }).click();
  await expect(buyer.getByLabel("M-Pesa number")).toHaveAccessibleDescription(/Safaricom number/);
  await expect(buyer.getByLabel("Your name")).toHaveValue("Amina Test");
  await buyer.getByLabel("M-Pesa number").fill("0711 000 002");
  await shot(buyer, "checkout");
  await buyer.getByRole("button", { name: "Pay KES 12,000 with M-Pesa" }).click();
  await heading(buyer, "Check your phone");
  await expect(buyer.getByText("0711 000 002")).toBeVisible();
  await lookOver(buyer);
  await shot(buyer, "check-your-phone");
  const link = buyer.url();

  await other.getByRole("button", { name: "Pay KES 12,000 with M-Pesa" }).click();
  await expect(other.getByRole("main").getByRole("alert")).toContainText("Someone else is paying for this rug");
  await other.goto("/rugs/buy-me");
  await expect(other.getByText("Someone is paying for this rug right now")).toBeVisible();
  await expect(other.getByRole("link", { name: "Buy now" })).toHaveCount(0);
  await expect(other.locator("main")).not.toContainText("Finish paying");
  await page.goto("/admin");
  await expect(page.getByRole("listitem").filter({ hasText: "Buy Me" })).toContainText("Someone is paying for it now");

  await buyer.goto("/rugs/buy-me");
  await buyer.getByRole("link", { name: "Finish paying" }).click();
  await buyer.getByRole("button", { name: "Cancel the prompt" }).click();
  await expect(buyer.getByText("That payment didn’t go through")).toBeVisible();
  await lookOver(buyer);
  await shot(buyer, "try-again");
  await buyer.getByRole("button", { name: "Pay KES 12,000 with M-Pesa" }).click();
  await buyer.getByRole("button", { name: "Pay KES 12,000", exact: true }).click();
  await heading(buyer, "It’s yours");
  await lookOver(buyer);
  await shot(buyer, "its-yours");
  await other.goto("/rugs/buy-me");
  await expect(other.getByText("Sold", { exact: true })).toBeVisible();

  await page.getByRole("link", { name: "Orders" }).click();
  await page.getByRole("navigation", { name: "Show" }).getByRole("link", { name: /^Paid/ }).click();
  await lookOver(page);
  await shot(page, "orders");
  await open(page, "Buy Me");
  await expect(page.getByText("Amina Test")).toBeVisible();
  await page.getByRole("button", { name: "Mark as packed" }).click();
  await expect(page.getByText("Add the delivery fee first")).toBeVisible();
  await expect(page.getByRole("button", { name: "Mark as sent" })).toHaveCount(0);
  await page.getByLabel("Delivery fee in KES").fill("lots");
  await page.getByRole("button", { name: "Save fee" }).click();
  await expect(page.getByLabel("Delivery fee in KES")).toHaveAccessibleDescription(/whole shillings/);
  await page.getByLabel("Delivery fee in KES").fill("500");
  await page.getByRole("button", { name: "Save fee" }).click();
  await expect(page.getByText("Delivery fee not paid: KES 500")).toBeVisible();
  const chat = new URL((await page.getByRole("link", { name: "Send payment link on WhatsApp" }).getAttribute("href"))!);
  expect(chat.pathname).toBe("/254711000002");
  expect(chat.searchParams.get("text")).toContain(link);

  await buyer.goto(link);
  await heading(buyer, "Pay KES 500");
  await buyer.getByRole("button", { name: "Pay KES 500 with M-Pesa" }).click();
  await buyer.getByRole("button", { name: "Pay KES 500", exact: true }).click();
  await heading(buyer, "Your rug is packed");
  // The owner's page notices by itself.
  await expect(page.getByText("Paid in full")).toBeVisible();
  await page.getByRole("button", { name: "Mark as sent" }).click();
  await expect(page.getByText("The rider can go.")).toBeVisible();
  await buyer.context().close();
  await other.context().close();
});

test("a custom order: deposit link, then the balance at the door", async ({ page, browser }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await signIn(page);
  await page.goto("/admin/orders");
  await page.getByRole("link", { name: "New custom order" }).click();
  await page.getByLabel("The rug").fill("Lion rug, 4 × 6 ft");
  await page.getByRole("button", { name: "Make the payment link" }).click();
  await expect(page.getByLabel("Agreed price in KES")).toHaveAccessibleDescription(/agreed price/);
  await expect(page.getByLabel("The rug")).toHaveValue("Lion rug, 4 × 6 ft");
  await page.getByLabel("Agreed price in KES").fill("12,000");
  await page.getByLabel("Customer’s name").fill("Brian Test");
  await page.getByLabel("Customer’s WhatsApp number").fill("0722 000 003");
  await page.getByLabel("Delivery area").fill("Nakuru town");
  await shot(page, "new-order");
  await page.getByRole("button", { name: "Make the payment link" }).click();
  await expect(page.getByText("Deposit not paid: KES 6,000")).toBeVisible();
  await expect(page.getByText("Don’t start the rug yet.")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Mark as/ })).toHaveCount(0);
  await lookOver(page);
  await shot(page, "order-deposit");
  const link = await page.getByLabel("The customer’s private link").inputValue();

  const customer = await (await browser.newContext({ viewport: { width: 375, height: 812 }, reducedMotion: "reduce" })).newPage();
  await customer.goto(link);
  await heading(customer, "Pay KES 6,000");
  await lookOver(customer);
  await shot(customer, "pay-deposit");
  // Their number is already filled in, so paying is one tap.
  await customer.getByRole("button", { name: "Pay KES 6,000 with M-Pesa" }).click();
  await customer.getByRole("button", { name: "Pay KES 6,000", exact: true }).click();
  await heading(customer, "Deposit paid");
  await expect(customer.getByRole("button", { name: /with M-Pesa/ })).toHaveCount(0);
  await shot(customer, "deposit-paid");

  await expect(page.getByText("Deposit paid.")).toBeVisible();
  await page.getByRole("button", { name: "Mark as packed" }).click();
  await page.getByLabel("Delivery fee in KES").fill("500");
  await page.getByRole("button", { name: "Save fee" }).click();
  await page.getByRole("button", { name: "Mark as sent" }).click();
  await expect(page.getByText("Balance not paid: KES 6,500")).toBeVisible();
  await expect(page.getByText("Keep the rider there until this says paid.")).toBeVisible();
  await lookOver(page);
  await shot(page, "order-balance");

  await customer.reload();
  await heading(customer, "Pay KES 6,500");
  await customer.getByRole("button", { name: "Pay KES 6,500 with M-Pesa" }).click();
  await customer.getByRole("button", { name: "Pay KES 6,500", exact: true }).click();
  await heading(customer, "On its way");
  await expect(page.getByText("The rider can go.")).toBeVisible();
  await shot(page, "order-paid");
  await page.getByRole("button", { name: "Mark as delivered" }).click();
  await expect(customer.getByRole("main")).toBeVisible();
  await customer.reload();
  await heading(customer, "Delivered");
  await customer.context().close();
});

test("cancelling asks first, and a cancelled link takes no money", async ({ page }) => {
  await signIn(page);
  await page.goto("/admin/orders/new");
  await page.getByLabel("The rug").fill("Wrong Price");
  await page.getByLabel("Agreed price in KES").fill("100");
  await page.getByLabel("Customer’s name").fill("Cara Test");
  await page.getByLabel("Customer’s WhatsApp number").fill("0733000004");
  await page.getByLabel("Delivery area").fill("Thika");
  await page.getByRole("button", { name: "Make the payment link" }).click();
  const link = await page.getByLabel("The customer’s private link").inputValue();
  await page.getByRole("button", { name: "Cancel this order" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Keep it" }).click();
  await expect(dialog).toBeHidden();
  await page.getByRole("button", { name: "Cancel this order" }).click();
  await dialog.getByRole("button", { name: "Cancel the order" }).click();
  await expect(page.getByText("Nothing was paid")).toBeVisible();
  await expect(dialog).toBeHidden();
  await page.goto(link);
  await heading(page, "This order is closed");
  await expect(page.getByRole("button", { name: /Pay/ })).toHaveCount(0);
});

test("a made-up order link shows the friendly page", async ({ page }) => {
  await page.goto("/order/nothing-here");
  await heading(page, "We can’t find that page");
});
