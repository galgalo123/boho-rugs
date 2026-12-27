import type { Metadata } from "next";
import { Figtree, League_Spartan } from "next/font/google";
import "./globals.css";

const league = League_Spartan({ variable: "--font-league", subsets: ["latin"] });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });

// Lets link previews, such as WhatsApp’s, find the picture.
const { VERCEL_PROJECT_PRODUCTION_URL: onVercel, URL: onNetlify } = process.env;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? (onVercel ? `https://${onVercel}` : (onNetlify ?? "http://localhost:3000"))),
  openGraph: { siteName: "Boho Rugs", type: "website", locale: "en_KE" },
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
        {children}
      </body>
    </html>
  );
}
