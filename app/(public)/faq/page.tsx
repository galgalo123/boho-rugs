import type { Metadata } from "next";
import { TextPage } from "@/components/TextPage";

export const metadata: Metadata = { title: "Questions", description: "Answers about custom rugs, prices, timing, deposits and delivery." };

// Waits for the current details, as the layout above explains.
export const instant = false;

export default function Page() {
  return <TextPage title="Questions" page="faq" />;
}
