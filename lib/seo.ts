import type { Metadata } from "next";
import { hotel } from "./hotel";
import { href, type Lang } from "./i18n";

export const SITE = "https://www.hotelmavillacotonou.com";

export const abs = (path: string) => SITE + (path === "/" ? "" : path);

export function alternates(lang: Lang, frPath: string): Metadata["alternates"] {
  return {
    canonical: lang === "en" ? href("en", frPath) : frPath,
    languages: { fr: frPath, en: href("en", frPath), "x-default": frPath },
  };
}

export const geo = { latitude: 6.375863, longitude: 2.453516 };

export function hotelSchema(lang: Lang) {
  const en = lang === "en";
  return {
    "@context": "https://schema.org",
    "@type": "Hotel",
    "@id": `${SITE}/#hotel`,
    name: hotel.name,
    alternateName: [hotel.fullName, "Hôtel Mavilla Cotonou", "Hotel Mavilla"],
    url: abs(en ? "/en" : "/"),
    logo: `${SITE}/images/logo-mavilla.png`,
    image: [`${SITE}/images/hotel-face.jpg`, `${SITE}/images/og-mavilla.jpg`, `${SITE}/images/ch3.jpg`, `${SITE}/images/restaurant-6.jpg`],
    description: en
      ? "Hotel in Akpakpa, Cotonou, Benin: air-conditioned triple rooms with breakfast included, a restaurant serving Beninese, African and European food, six event venues, a rooftop bar and guided day tours to Ouidah, Ganvié and Porto-Novo."
      : "Hôtel à Akpakpa, Cotonou, Bénin : chambres triples climatisées avec petit-déjeuner compris, restaurant de cuisine béninoise, africaine et européenne, six salles de réception, bar sur le rooftop et circuits guidés vers Ouidah, Ganvié et Porto-Novo.",
    telephone: hotel.phones[0].replace(/\s/g, ""),
    email: hotel.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Rue 1458, Lom-Nava, Akpakpa",
      addressLocality: "Cotonou",
      addressRegion: "Littoral",
      addressCountry: "BJ",
    },
    geo: { "@type": "GeoCoordinates", ...geo },
    hasMap: hotel.mapsUrl,
    sameAs: hotel.socials.map((s) => s.url),
    priceRange: "30 000 – 60 000 FCFA",
    currenciesAccepted: "XOF",
    checkinTime: "13:00",
    checkoutTime: "12:00",
    availableLanguage: ["fr", "en"],
    amenityFeature: [
      [en ? "Breakfast included" : "Petit-déjeuner compris", true],
      [en ? "Free airport shuttle" : "Navette aéroport gratuite", true],
      [en ? "Free parking" : "Parking gratuit", true],
      ["Wi-Fi", true],
      [en ? "Air conditioning" : "Climatisation", true],
      [en ? "Restaurant" : "Restaurant", true],
      [en ? "Rooftop bar" : "Bar sur le rooftop", true],
      [en ? "Event venues" : "Salles de réception", true],
      [en ? "Lift" : "Ascenseur", true],
    ].map(([name, value]) => ({ "@type": "LocationFeatureSpecification", name, value })),
  };
}

export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
