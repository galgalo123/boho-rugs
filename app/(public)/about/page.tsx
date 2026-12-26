import type { Metadata } from "next";
import { TextPage } from "@/components/TextPage";

export const metadata: Metadata = { title: "About", description: "Who makes Boho Rugs, and how a tufted rug is made by hand." };

export default function Page() {
  return <TextPage title="About" page="about" />;
}
