import type { Metadata } from "next";
import { TextPage } from "@/components/TextPage";

export const metadata: Metadata = { title: "About", description: "A rug tufting studio in Nairobi, Kenya, making one of one rugs by hand. See how a rug is made, from yarn to delivery." };

// Waits for the current details, as the layout above explains.
export const instant = false;

export default function Page() {
  return <TextPage title="About" page="about" />;
}
