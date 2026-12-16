export const hotel = {
  name: "Hôtel Mavilla",
  fullName: "Hôtel Mavilla Tourisme",
  city: "Cotonou",
  address: "Rue 1458, Akpakpa, Cotonou, Bénin",
  addressDetail: "Lom-Nava, juste après la mosquée, non loin du carrefour Ciné-Concorde",
  plusCode: "9FG3+8CR",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=HOTEL+MAVILLA+Cotonou+9FG3%2B8CR",
  phones: ["+229 01 97 19 83 00", "+229 01 52 09 77 77"],
  whatsapp: "2290197198300",
  email: "hotelmavilla@yahoo.com",
  checkIn: "13 h",
  checkOut: "12 h",
  breakfast: "6 h 30 – 10 h",
  longStayNights: 15,
  longStayDiscount: 10,
  packageDiscount: 10,
  rating: 8.8,
};

export const telHref = (p: string) => `tel:${p.replace(/\s/g, "")}`;

export const fcfa = (n: number) =>
  new Intl.NumberFormat("fr-FR").format(Math.round(n)).replace(/ | /g, " ") + " FCFA";

export const nav = [
  { href: "/chambres", label: "Chambres" },
  { href: "/restaurant", label: "Restaurant" },
  { href: "/salles", label: "Salles" },
  { href: "/tourisme", label: "Tourisme" },
  { href: "/visite", label: "Visite" },
  { href: "/contact", label: "Contact" },
];
