import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Figtree } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { getLang } from "@/lib/lang";
import FormRescue from "@/components/FormRescue";
import { SITE } from "@/lib/seo";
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


const meta = {
  fr: {
    title: "Hôtel Mavilla, Cotonou",
    description: "Hôtel à Akpakpa, Cotonou : chambres triples avec petit-déjeuner, restaurant béninois, salles de réception et circuits touristiques vers Ouidah, Ganvié et Porto-Novo.",
    locale: "fr_FR",
    alt: "en_GB",
  },
  en: {
    title: "Hôtel Mavilla, Cotonou",
    description: "Hotel in Akpakpa, Cotonou: triple rooms with breakfast, a Beninese restaurant, event venues and guided tours to Ouidah, Ganvié and Porto-Novo.",
    locale: "en_GB",
    alt: "fr_FR",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const m = meta[await getLang()];
  return {
    metadataBase: new URL(SITE),
    title: { default: m.title, template: "%s · Hôtel Mavilla Cotonou" },
    description: m.description,
    openGraph: {
      type: "website",
      locale: m.locale,
      alternateLocale: [m.alt],
      siteName: "Hôtel Mavilla Cotonou",
      images: [{ url: "/images/og-mavilla.jpg", width: 1200, height: 630, alt: "Hôtel Mavilla, Cotonou" }],
    },
    icons: { icon: "/images/logo-mavilla.png", apple: "/images/logo-mavilla.png" },
  };
}

export const viewport: Viewport = { themeColor: "#4a0d16" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getLang();
  return (
    <html lang={lang} className={`${cormorant.variable} ${figtree.variable}`} suppressHydrationWarning>
      <body>
        {children}
        <FormRescue lang={lang} />
        <Analytics />
      </body>
    </html>
  );
}
