import type { Metadata } from "next";
import { TextPage } from "@/components/TextPage";

export const metadata: Metadata = { title: "Questions", description: "Answers about custom rugs, prices, timing, deposits and delivery." };

export default function Page() {
  return <TextPage title="Questions" page="faq" />;
}
