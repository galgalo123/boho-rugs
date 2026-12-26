import type { Metadata } from "next";
import { TextPage } from "@/components/TextPage";

export const metadata: Metadata = { title: "Policies", description: "Deposits, refunds, returns, delivery and privacy at Boho Rugs." };

// Waits for the current details, as the layout above explains.
export const instant = false;

export default function Page() {
  return <TextPage title="Policies" page="policies" />;
}
