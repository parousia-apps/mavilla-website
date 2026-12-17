import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Figtree } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["400", "500"],
  variable: "--font-cormorant",
  display: "swap",
  preload: true,
});

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-figtree",
  display: "swap",
});

const site = process.env.SITE_URL || "https://hotelmavillacotonou.com";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Hôtel Mavilla, Cotonou", template: "%s · Hôtel Mavilla Cotonou" },
  description:
    "Hôtel à Akpakpa, Cotonou : chambres triples avec petit-déjeuner, restaurant béninois, salles de réception et circuits touristiques vers Ouidah, Ganvié et Porto-Novo.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Hôtel Mavilla Cotonou",
    images: [{ url: "/images/og-mavilla.jpg", width: 1200, height: 630, alt: "Hôtel Mavilla, Cotonou" }],
  },
  icons: { icon: "/images/logo-mavilla.png", apple: "/images/logo-mavilla.png" },
};

export const viewport: Viewport = { themeColor: "#4a0d16" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${cormorant.variable} ${figtree.variable}`} suppressHydrationWarning>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
