import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderSum } from "@/components/OrderSum";
import { OrderThread } from "@/components/OrderThread";
import { PayForm, TestPhone } from "@/components/PayForms";
import { Refresh } from "@/components/Refresh";
import { TEST_PROVIDER } from "@/lib/mpesa";
import { dueNow, isLapsed, livePrompt, orderName, paidKes, type Order, type PaymentKind } from "@/lib/order-rules";
import { customerOrder, siteSettings } from "@/lib/public";
import { formatKes } from "@/lib/size";
import { localNumber, whatsappLink } from "@/lib/whatsapp";

// Private: whoever has the link can see the order, so it stays out of search engines and out of other sites' records.
export const metadata: Metadata = { title: "Your order", robots: { index: false }, referrer: "no-referrer" };

// Waits for the current details, as the layout above explains.
export const instant = false;

const WHY: Record<PaymentKind, string> = {
  full: "This pays for your rug in full. We agree the delivery fee with you afterwards.",
  deposit: "This is your 50% deposit. We start making your rug once it’s paid. You pay the rest on the day of delivery.",
  balance: "Your rug is on its way. This is the rest of the price with delivery, due before the rider leaves.",
  delivery: "This is the delivery fee we agreed. We send your rug once it’s paid.",
};

/** What to say when there is nothing to pay. */
function news(order: Order): { title: string; text: string } {
  const custom = order.kind === "custom";
  switch (order.stage) {
    case "cancelled":
      return { title: "This order is closed", text: paidKes(order) ? "Message us on WhatsApp about the money you paid." : "Nothing was paid. Message us if you’d still like a rug." };
    case "packed":
      return { title: "Your rug is packed", text: custom ? "We’ll tell you when it’s on its way. You can pay the rest here on the day." : "We’ll tell you when it’s on its way." };
    case "sent":
      return { title: "On its way", text: "Everything is paid. The rider has nothing to collect." };
    case "delivered":
      return { title: "Delivered", text: "Everything is paid. Enjoy your rug." };
    default:
      return custom
        ? { title: "Deposit paid", text: "Thank you. We’re making your rug, and we’ll show it to you when it’s finished. You pay the rest here on the day of delivery." }
        : { title: "It’s yours", text: order.deliveryKes === null ? "Thank you. We’ll message you on WhatsApp to agree delivery. If there’s a fee, you can pay it on this page." : "Thank you. Everything is paid, and we’re getting your rug ready to send." };
  }
}

export default async function OrderPage({ params }: PageProps<"/order/[token]">) {
  const order = await customerOrder((await params).token);
  if (!order) notFound();
  const { whatsappNumber } = await siteSettings();
  const now = new Date();
  const due = dueNow(order);
  const prompt = due && livePrompt(order, now);
  const last = order.payments.at(-1);
  const ask = whatsappLink(whatsappNumber, `Hi Boho Rugs, it’s about my order ${orderName(order)} (${order.title}).`);

  return (
    <div className="wrap max-w-xl pb-24 pt-8 md:pt-14">
      <p className="font-semibold text-soft wrap-anywhere">
        {orderName(order)}, {order.title}
      </p>

      {due && last?.state === "waiting" && <Refresh seconds={prompt ? 3 : 10} />}
      <div aria-live="polite">
        {prompt ? (
          <>
            <h1 className="mt-3 text-5xl md:text-7xl">Check your phone</h1>
            <p className="mt-5 text-lg">
              Enter your M-Pesa PIN on {localNumber(prompt.phone)} to pay <b className="whitespace-nowrap">{formatKes(prompt.amountKes)}</b>. This page changes by itself once it’s paid.
            </p>
          </>
        ) : due ? (
          <>
            <h1 className="mt-3 text-5xl md:text-7xl">Pay {formatKes(due.amountKes)}</h1>
            <p className="mt-5 text-lg">{WHY[due.kind]}</p>
            {last && last.state !== "paid" && (
              <p className="mt-5 border-l-4 border-yarn pl-3 font-semibold">{last.state === "failed" ? "That payment didn’t go through. You can try again." : "We didn’t hear back from M-Pesa. If you got a confirmation SMS, wait here for a moment. Otherwise, try again."}</p>
            )}
            {isLapsed(order, now) && <p className="mt-5 font-semibold">We’re no longer holding this rug for you. If nobody else has bought it, you can still pay.</p>}
          </>
        ) : (
          <>
            <h1 className="mt-3 text-5xl md:text-7xl">{news(order).title}</h1>
            <p className="mt-5 text-lg">{news(order).text}</p>
          </>
        )}
      </div>

      {prompt?.provider === TEST_PROVIDER && (
        <div className="mt-8">
          <TestPhone token={order.token} amountKes={prompt.amountKes} />
        </div>
      )}
      {due && !prompt && (
        <div className="mt-8">
          <PayForm key={due.amountKes} token={order.token} amountKes={due.amountKes} phone={localNumber(last?.phone ?? order.customerPhone)} />
        </div>
      )}

      {order.stage !== "waiting" && order.stage !== "cancelled" && (
        <div className="mt-10">
          <OrderThread kind={order.kind} stage={order.stage} />
        </div>
      )}
      <section aria-label="What it costs" className="mt-10 rounded-3xl border-2 border-ink p-6">
        <OrderSum order={order} />
      </section>
      <a href={ask} target="_blank" rel="noreferrer" className="btn mt-8 w-full border-2 border-ink hover:bg-ink hover:text-paper">
        Ask on WhatsApp
      </a>
      {order.stage !== "waiting" && order.stage !== "cancelled" && (
        <p className="mt-6 text-soft">
          Keep this page’s link to see how your order is doing, or <Link href="/shop" className="font-bold text-blue underline underline-offset-4">see more rugs</Link>.
        </p>
      )}
    </div>
  );
}
