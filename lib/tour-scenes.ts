export type Hotspot = { x: number; y: number; title: string; text: string };
export type Scene = {
  id: string;
  place: string;
  title: string;
  text: string;
  img: string;
  w: number;
  h: number;
  hotspots: Hotspot[];
  cta?: { href: string; label: string };
  roomSlug?: string;
};

export const scenes: Scene[] = [
  {
    id: "facade",
    place: "Rue 1458, Akpakpa",
    title: "Bienvenue à Mavilla",
    text: "Quatre étages, une colonne de verre bleu et, tout en haut, un rooftop avec son bar. L’hôtel est à quelques pas de la mosquée Lom-Nava, à Akpakpa. Poussez la porte.",
    img: "/images/facade-hotel.webp",
    w: 816,
    h: 1020,
    hotspots: [
      { x: 50, y: 40, title: "La colonne vitrée", text: "Le trait bleu qui court sur les quatre étages et fait reconnaître l’hôtel depuis la rue." },
      { x: 48, y: 80, title: "L’entrée", text: "Les portes vitrées ouvrent directement sur la réception." },
      { x: 88, y: 68, title: "On vous attend", text: "Arrivée dès 13 h, départ avant 12 h. Parking gratuit pour les clients." },
    ],
  },
  {
    id: "reception",
    place: "Accueil",
    title: "La réception",
    text: "Un comptoir de marbre gris, gravé du losange Mavilla. C’est ici qu’on vous remet vos clés, qu’on organise vos circuits et qu’on appelle votre taxi.",
    img: "/images/hall.webp",
    w: 765,
    h: 1020,
    hotspots: [
      { x: 49, y: 73, title: "Le losange Mavilla", text: "Le logo de la maison, incrusté dans le marbre du comptoir." },
      { x: 30, y: 58, title: "Le comptoir", text: "Réservations, circuits, navette aéroport gratuite : tout se règle ici, sur place." },
      { x: 89, y: 57, title: "Au frais", text: "Le hall est climatisé, comme tout l’hôtel." },
    ],
    cta: { href: "/tourisme", label: "Réserver un circuit à la réception" },
  },
  {
    id: "salon",
    place: "Accueil",
    title: "Le salon",
    text: "Des canapés orange, un écran et le drapeau du Bénin : le salon où l’on attend son guide, où l’on retrouve ses proches. Au fond, l’ascenseur monte aux chambres et au bar du rooftop.",
    img: "/images/hall-1.webp",
    w: 1360,
    h: 766,
    hotspots: [
      { x: 80, y: 60, title: "Les canapés", text: "Un coin confortable pour patienter avant le départ d’un circuit." },
      { x: 7, y: 30, title: "Vert, jaune, rouge", text: "Le drapeau du Bénin accueille les visiteurs." },
      { x: 46, y: 36, title: "L’ascenseur", text: "Il dessert les quatre étages de chambres et le rooftop, où le bar vous attend pour le dernier verre." },
    ],
  },
  {
    id: "restaurant",
    place: "Restaurant",
    title: "La salle à manger",
    text: "Colonnes habillées de mosaïque, rideaux dorés, sol de marbre sombre. On y sert le petit-déjeuner chaque matin, puis l’amiwo, l’ablo et le poisson braisé.",
    img: "/images/restaurant-6.jpg",
    w: 1600,
    h: 1066,
    hotspots: [
      { x: 11, y: 40, title: "Les colonnes", text: "Habillées de mosaïque sombre, elles rythment toute la salle." },
      { x: 50, y: 57, title: "Tables dressées", text: "Des tables rondes pour deux, de grandes tables pour les groupes." },
      { x: 68, y: 28, title: "Rideaux dorés", text: "La lumière de la journée filtrée en or." },
      { x: 47, y: 30, title: "L’écran", text: "Pratique pour les déjeuners de travail et les réceptions." },
    ],
    cta: { href: "/restaurant", label: "Voir la carte" },
  },
  {
    id: "prestige",
    place: "Événements",
    title: "La Salle Prestige",
    text: "Nappes blanches, chaises rouges, buffet chaud : la grande salle se dresse pour les mariages, les anniversaires et les dîners de gala.",
    img: "/images/salle-prestige.jpg",
    w: 1024,
    h: 699,
    hotspots: [
      { x: 82, y: 72, title: "Le buffet", text: "Le restaurant assure le service sur place, du cocktail au dessert." },
      { x: 33, y: 56, title: "En banquet", text: "Longues tables dressées, configuration selon le nombre d’invités." },
      { x: 50, y: 38, title: "La décoration", text: "Fleurs et couleurs à votre goût, à préciser dans votre devis." },
    ],
    cta: { href: "/salles#devis", label: "Demander un devis" },
  },
  {
    id: "royale",
    place: "Événements",
    title: "La Salle Royale",
    text: "La salle de travail : grande table en U, chaises habillées, climatisation et mur de présentation. Séminaires, formations et assemblées.",
    img: "/images/event-prestige.jpg",
    w: 576,
    h: 768,
    hotspots: [
      { x: 40, y: 68, title: "Table en U", text: "Ou en théâtre, ou en classe : la salle se reconfigure." },
      { x: 37, y: 40, title: "Mur de présentation", text: "Pour vos banderoles, vos projections, vos prises de parole." },
      { x: 70, y: 38, title: "Colonnes en mosaïque", text: "Le même habillage que le restaurant, pour un ensemble cohérent." },
    ],
    cta: { href: "/salles?evenement=Séminaires#devis", label: "Organiser un séminaire" },
  },
  {
    id: "standard",
    place: "Chambres",
    title: "Triple Standard",
    text: "Le mur corail, les appliques en laiton et un grand lit blanc. La chambre la plus simple garde l’essentiel : climatisation et salle d’eau privée.",
    img: "/images/ch00-standard.jpg",
    w: 580,
    h: 768,
    roomSlug: "triple-standard",
    hotspots: [
      { x: 55, y: 72, title: "Le lit", text: "Une grande literie blanche, refaite chaque jour." },
      { x: 65, y: 51, title: "Les appliques", text: "Une lumière douce pour lire le soir." },
      { x: 87, y: 34, title: "La climatisation", text: "Réglable depuis la chambre." },
    ],
  },
  {
    id: "classique",
    place: "Chambres",
    title: "Triple Classique",
    text: "Murs clairs, ventilateur au plafond en plus de la climatisation, table de chevet avec téléphone. Calme, net, reposant.",
    img: "/images/ch2.jpg",
    w: 1600,
    h: 2133,
    roomSlug: "triple-classique",
    hotspots: [
      { x: 55, y: 74, title: "Le lit", text: "Une literie généreuse pour les familles comme pour les voyageurs d’affaires." },
      { x: 38, y: 31, title: "Le ventilateur", text: "Pour ceux qui préfèrent l’air brassé à la clim." },
      { x: 79, y: 71, title: "Le chevet", text: "Avec téléphone pour joindre la réception." },
    ],
  },
  {
    id: "confort",
    place: "Chambres",
    title: "Triple Confort",
    text: "Mur bleu glacier, rideaux occultants et un vrai coin salon. La chambre où l’on reste plusieurs jours, et où l’on peut travailler au calme.",
    img: "/images/ch0.jpg",
    w: 576,
    h: 768,
    roomSlug: "triple-confort",
    hotspots: [
      { x: 85, y: 58, title: "Le coin salon", text: "Un fauteuil et une banquette pour lire ou travailler." },
      { x: 75, y: 45, title: "Rideaux occultants", text: "Pour dormir tard après une journée à Ganvié." },
      { x: 30, y: 72, title: "Le lit", text: "Literie premium, linge bleu indigo." },
    ],
  },
  {
    id: "deluxe",
    place: "Chambres",
    title: "Triple Deluxe",
    text: "Le mur émeraude, les appliques dorées et le grand lit habillé de lin fleuri : la plus belle chambre de la maison, pour les occasions.",
    img: "/images/ch3.jpg",
    w: 1600,
    h: 2133,
    roomSlug: "triple-deluxe",
    hotspots: [
      { x: 25, y: 38, title: "Le mur émeraude", text: "La couleur qui fait de la Deluxe une chambre à part." },
      { x: 52, y: 47, title: "Éclairage d’ambiance", text: "Deux appliques dorées de chaque côté du lit." },
      { x: 62, y: 72, title: "Le grand lit", text: "Linge fleuri, literie premium." },
    ],
  },
];

type SceneText = { place: string; title: string; text: string; hotspots: [string, string][]; cta?: string };

const en: Record<string, SceneText> = {
  facade: {
    place: "Rue 1458, Akpakpa",
    title: "Welcome to Mavilla",
    text: "Four floors, a column of blue glass and, right at the top, a rooftop with its bar. The hotel is a few steps from the Lom-Nava mosque, in Akpakpa. Push the door.",
    hotspots: [["The glass column", "The blue line running up all four floors that makes the hotel easy to spot from the street."], ["The entrance", "The glass doors open straight onto the reception."], ["We are expecting you", "Check-in from 1 pm, check-out by noon. Free parking for guests."]],
  },
  reception: {
    place: "Welcome",
    title: "The reception",
    text: "A grey marble counter engraved with the Mavilla diamond. This is where we hand you your keys, organise your tours and call your taxi.",
    hotspots: [["The Mavilla diamond", "The hotel’s logo, set into the marble of the counter."], ["The counter", "Bookings, tours, free airport shuttle: everything is arranged here, on the spot."], ["Nice and cool", "The lobby is air-conditioned, like the whole hotel."]],
    cta: "Book a tour at the reception",
  },
  salon: {
    place: "Welcome",
    title: "The lounge",
    text: "Orange sofas, a screen and the flag of Benin: the lounge where you wait for your guide or meet your family. At the back, the lift goes up to the rooms and the rooftop bar.",
    hotspots: [["The sofas", "A comfortable corner to wait before a tour sets off."], ["Green, yellow, red", "The flag of Benin welcomes visitors."], ["The lift", "It serves the four floors of rooms and the rooftop, where the bar awaits you for a last drink."]],
  },
  restaurant: {
    place: "Restaurant",
    title: "The dining room",
    text: "Mosaic columns, golden curtains, a dark marble floor. Breakfast is served here every morning, then amiwo, ablo and grilled fish.",
    hotspots: [["The columns", "Clad in dark mosaic, they set the rhythm of the whole room."], ["Laid tables", "Round tables for two, long tables for groups."], ["Golden curtains", "Daylight filtered into gold."], ["The screen", "Handy for working lunches and receptions."]],
    cta: "See the menu",
  },
  prestige: {
    place: "Events",
    title: "The Salle Prestige",
    text: "White tablecloths, red chairs, a hot buffet: the large hall is set for weddings, birthdays and gala dinners.",
    hotspots: [["The buffet", "The restaurant caters on site, from cocktails to dessert."], ["Banquet style", "Long laid tables, arranged for the number of guests."], ["The decoration", "Flowers and colours to your taste, to be set out in your quote."]],
    cta: "Request a quote",
  },
  royale: {
    place: "Events",
    title: "The Salle Royale",
    text: "The working room: a large U-shaped table, dressed chairs, air conditioning and a presentation wall. Seminars, training days and meetings.",
    hotspots: [["U-shaped table", "Or theatre style, or classroom: the room can be rearranged."], ["Presentation wall", "For your banners, your slides, your speeches."], ["Mosaic columns", "The same finish as the restaurant, for a consistent look."]],
    cta: "Organise a seminar",
  },
  standard: {
    place: "Rooms",
    title: "Triple Standard",
    text: "A coral wall, brass wall lamps and a large white bed. The simplest room keeps the essentials: air conditioning and a private shower room.",
    hotspots: [["The bed", "Large white bedding, made up every day."], ["The wall lamps", "A soft light for reading in the evening."], ["Air conditioning", "Adjustable from the room."]],
  },
  classique: {
    place: "Rooms",
    title: "Triple Classique",
    text: "Light walls, a ceiling fan as well as air conditioning, a bedside table with a phone. Calm, clean, restful.",
    hotspots: [["The bed", "Generous bedding for families and business travellers alike."], ["The ceiling fan", "For those who prefer moving air to air conditioning."], ["The bedside table", "With a phone to call the reception."]],
  },
  confort: {
    place: "Rooms",
    title: "Triple Confort",
    text: "An ice-blue wall, blackout curtains and a real seating area. The room for staying several days, and for working in peace.",
    hotspots: [["The seating area", "An armchair and a bench to read or work."], ["Blackout curtains", "To sleep in after a day at Ganvié."], ["The bed", "Premium bedding, indigo linen."]],
  },
  deluxe: {
    place: "Rooms",
    title: "Triple Deluxe",
    text: "The emerald wall, golden wall lamps and a large bed dressed in floral linen: the finest room in the house, for special occasions.",
    hotspots: [["The emerald wall", "The colour that sets the Deluxe apart."], ["Mood lighting", "Two golden wall lamps on either side of the bed."], ["The large bed", "Floral linen, premium bedding."]],
  },
};

export function scenesFor(lang: "fr" | "en"): Scene[] {
  if (lang === "fr") return scenes;
  return scenes.map((sc) => {
    const t = en[sc.id];
    if (!t) return sc;
    return {
      ...sc,
      place: t.place,
      title: t.title,
      text: t.text,
      hotspots: sc.hotspots.map((h, i) => (t.hotspots[i] ? { ...h, title: t.hotspots[i][0], text: t.hotspots[i][1] } : h)),
      cta: sc.cta && t.cta ? { ...sc.cta, label: t.cta } : sc.cta,
    };
  });
}
