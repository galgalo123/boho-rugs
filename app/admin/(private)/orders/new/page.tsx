import type { Metadata } from "next";
import { NewOrderForm } from "@/components/OrderForms";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "New custom order" };

export default async function NewOrderPage() {
  await requireOwner();
  return (
    <>
      <h1 className="text-4xl md:text-5xl">New custom order</h1>
      <p className="mb-8 mt-3 text-soft">Once you’ve agreed a price in the chat, fill this in. You get a link to send for the deposit, and the same link takes the balance later.</p>
      <NewOrderForm />
    </>
  );
}
