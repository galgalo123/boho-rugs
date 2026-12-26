import type { Metadata } from "next";
import { TextPage } from "@/components/TextPage";

export const metadata: Metadata = { title: "Rug care", description: "How to vacuum, spot clean and store a hand-tufted acrylic rug with a non-slip backing." };

// Waits for the current details, as the layout above explains.
export const instant = false;

export default function Page() {
  return <TextPage title="Rug care" page="care" />;
}
