export const hotel = {
  name: "Hôtel Mavilla",
  fullName: "Hôtel Mavilla Tourisme",
  city: "Cotonou",
  address: "Rue 1458, Akpakpa, Cotonou, Bénin",
  addressDetail: "Lom-Nava, juste après la mosquée, non loin du carrefour Ciné-Concorde",
  addressDetailEn: "Lom-Nava, just past the mosque, near the Ciné-Concorde junction",
  plusCode: "9FG3+8CR",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=HOTEL+MAVILLA+Cotonou+9FG3%2B8CR",
  phones: ["+229 01 97 19 83 00", "+229 01 52 09 77 77"],
  whatsapp: "2290197198300",
  socials: [
    { name: "TikTok", url: "https://www.tiktok.com/@hotel.mavilla.cot" },
    { name: "Facebook", url: "https://www.facebook.com/profile.php?id=61550567781007" },
  ],
  email: "mavilla@hotelmavillacotonou.com",
  checkIn: "13 h",
  checkOut: "12 h",
  breakfast: "7 h – 11 h",
  longStayNights: 15,
  longStayDiscount: 10,
  packageDiscount: 10,
  rating: 8.8,
};

export const telHref = (p: string) => `tel:${p.replace(/\s/g, "")}`;

export const fcfa = (n: number) =>
  new Intl.NumberFormat("fr-FR").format(Math.round(n)).replace(/ | /g, " ") + " FCFA";

export const nav = [
  { href: "/chambres", fr: "Chambres", en: "Rooms" },
  { href: "/restaurant", fr: "Restaurant", en: "Restaurant" },
  { href: "/salles", fr: "Salles", en: "Venues" },
  { href: "/tourisme", fr: "Tourisme", en: "Tours" },
  { href: "/visite", fr: "Visite", en: "Virtual tour" },
  { href: "/contact", fr: "Contact", en: "Contact" },
];

export const venues = [
  { name: "Salle Prestige", price: 350000 },
  { name: "Salle Amazone", price: 250000 },
  { name: "Salle Royale", price: 250000 },
  { name: "Salle Vision", price: 150000 },
  { name: "Rooftop", price: 150000 },
  { name: "Salle ABS", price: 50000 },
];

// point d'intérêt des photos verticales, pour que le recadrage garde les têtes
const FOCUS: Record<string, string> = {
  "/images/tourisme/amazone.jpg": "50% 4%",
  "/images/tourisme/roi-toffa.jpg": "50% 0%",
  "/images/tourisme/agoualand.jpg": "50% 14%",
};
export const focusOf = (src: string) => (FOCUS[src] ? { objectPosition: FOCUS[src] } : undefined);
