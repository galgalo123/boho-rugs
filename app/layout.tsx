import type { Metadata } from "next";
import { Figtree, League_Spartan } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const league = League_Spartan({ variable: "--font-league", subsets: ["latin"] });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Boho Rugs", template: "%s | Boho Rugs" },
  description: "Hand-tufted rugs, ready to buy or made to order from your own idea.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${league.variable} ${figtree.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col overflow-x-clip">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-paper focus:p-4">
          Skip to content
        </a>
        <p className="bg-mist px-5 py-2 text-center text-sm">Design preview. The rugs, names, prices and photos are samples.</p>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
