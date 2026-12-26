import type { Metadata } from "next";
import { TextPage } from "@/components/TextPage";

export const metadata: Metadata = { title: "Rug care", description: "How to clean and look after a tufted rug." };

export default function Page() {
  return <TextPage title="Rug care" page="care" />;
}
