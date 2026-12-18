import { bilingual, emailHtml, mailto, site, tel, whatsappHref, type Button, type Email, type Row } from "@/lib/email";
import { fcfa, hotel } from "@/lib/hotel";
import { notifyHotel, sendMail } from "@/lib/mail";
import { longDate } from "@/lib/pricing";
import type { Booking, Status, TourBooking } from "@/lib/data";

type Lang = "fr" | "en";
type Event = "confirmed" | "refused" | "cancelled" | "completed" | "message";

type Kind = "room" | "tour";

const TOUR_COMPLETED: Record<Lang, { subject: string; title: string; text: string }> = {
  fr: { subject: "Merci pour cette excursion", title: "Merci pour cette excursion", text: "Toute l’équipe vous remercie d’avoir découvert le Bénin avec l’Hôtel Mavilla. Nous espérons vous emmener très vite vers de nouvelles étapes." },
  en: { subject: "Thank you for touring with us", title: "Thank you for touring with us", text: "The whole team thanks you for discovering Benin with Hôtel Mavilla. We hope to take you to new places very soon." },
};

const copyOf = (ev: Event, kind: Kind, l: Lang) => (ev === "completed" && kind === "tour" ? TOUR_COMPLETED[l] : COPY[ev][l]);

export const eventOf = (from: Status, to: Status): Event | null =>
  to === "confirmed" && from === "pending" ? "confirmed"
  : to === "cancelled" && from === "pending" ? "refused"
  : to === "cancelled" && from === "confirmed" ? "cancelled"
  : to === "completed" ? "completed"
  : null;

const hasEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

const COPY: Record<Event, Record<Lang, { subject: string; title: string; text: string }>> = {
  confirmed: {
    fr: { subject: "Votre réservation est confirmée", title: "Votre réservation est confirmée", text: "Bonne nouvelle : la réception a confirmé votre réservation. Nous avons hâte de vous accueillir." },
    en: { subject: "Your booking is confirmed", title: "Your booking is confirmed", text: "Good news: the reception has confirmed your booking. We look forward to welcoming you." },
  },
  refused: {
    fr: { subject: "Votre demande de réservation", title: "Nous ne pouvons pas accepter votre demande", text: "Nous sommes désolés, nous ne pouvons pas donner suite à votre demande pour ces dates. N’hésitez pas à nous écrire : nous chercherons avec vous une autre solution." },
    en: { subject: "Your booking request", title: "We cannot accept your request", text: "We are sorry, we are unable to accept your request for these dates. Feel free to write to us: we will look for another option with you." },
  },
  cancelled: {
    fr: { subject: "Votre réservation est annulée", title: "Votre réservation est annulée", text: "Votre réservation a été annulée. S’il s’agit d’une erreur, ou si vous souhaitez choisir d’autres dates, écrivez-nous." },
    en: { subject: "Your booking has been cancelled", title: "Your booking has been cancelled", text: "Your booking has been cancelled. If this is a mistake, or if you would like other dates, write to us." },
  },
  completed: {
    fr: { subject: "Merci pour votre séjour", title: "Merci pour votre séjour", text: "Toute l’équipe vous remercie d’avoir séjourné à l’Hôtel Mavilla. Nous espérons vous revoir très vite à Cotonou." },
    en: { subject: "Thank you for your stay", title: "Thank you for your stay", text: "The whole team thanks you for staying at Hôtel Mavilla. We hope to see you again soon in Cotonou." },
  },
  message: {
    fr: { subject: "Un message de l’Hôtel Mavilla", title: "Un message de l’hôtel", text: "" },
    en: { subject: "A message from Hôtel Mavilla", title: "A message from the hotel", text: "" },
  },
};

const HOTEL_LABEL: Record<Event, string> = {
  confirmed: "Réservation confirmée",
  refused: "Réservation refusée",
  cancelled: "Réservation annulée",
  completed: "Séjour terminé",
  message: "Message au client",
};

type Item = {
  kind: "room" | "tour";
  ref: string;
  lang: Lang;
  name: string;
  email: string;
  phone: string;
  rows: Record<Lang, Row[]>;
  total: number;
};

export const roomItem = (b: Booking): Item => {
  const nights = (l: Lang) => (l === "en" ? `${b.nights} night${b.nights > 1 ? "s" : ""}, ${b.guests} guest${b.guests > 1 ? "s" : ""}` : `${b.nights} nuit${b.nights > 1 ? "s" : ""}, ${b.guests} personne${b.guests > 1 ? "s" : ""}`);
  return {
    kind: "room",
    ref: b.ref,
    lang: b.lang === "en" ? "en" : "fr",
    name: b.name,
    email: b.email,
    phone: b.phone,
    total: b.total,
    rows: {
      fr: [["Chambre", b.room_name || ""], ["Arrivée", longDate(b.check_in, "fr")], ["Départ", longDate(b.check_out, "fr")], ["Séjour", nights("fr")]],
      en: [["Room", b.room_name || ""], ["Check-in", longDate(b.check_in, "en")], ["Check-out", longDate(b.check_out, "en")], ["Stay", nights("en")]],
    },
  };
};

export const tourItem = (t: TourBooking, stops: string): Item => ({
  kind: "tour",
  ref: t.ref,
  lang: (t.lang ?? t.language) === "en" ? "en" : "fr",
  name: t.name,
  email: t.email,
  phone: t.phone,
  total: t.total,
  rows: {
    fr: [["Circuit", stops], ["Date", longDate(t.date, "fr")], ["Personnes", String(t.people)]],
    en: [["Tour", stops], ["Date", longDate(t.date, "en")], ["Guests", String(t.people)]],
  },
});

function practical(ev: Event, it: Item, l: Lang): Row[] {
  if (ev !== "confirmed" || it.kind !== "room") return [];
  return l === "en"
    ? [["Rooms ready", `from ${hotel.checkIn.replace(" h", ":00")}`], ["Breakfast", hotel.breakfast.replace(/ h/g, ":00")], ["Payment", "At the hotel, on arrival"]]
    : [["Chambre prête", `dès ${hotel.checkIn}`], ["Petit-déjeuner", hotel.breakfast], ["Règlement", "Sur place, à l’arrivée"]];
}

export async function sendStatusMails(ev: Event, it: Item, note: string) {
  let sent = false;
  const first = it.lang;
  const buttonsOf = (l: Lang): Button[] =>
    ev === "completed"
      ? [{ label: l === "en" ? "Leave a review on Google" : "Laisser un avis sur Google", href: hotel.mapsUrl, primary: true }, { label: l === "en" ? "Book again" : "Réserver à nouveau", href: `${site}${l === "en" ? "/en" : ""}${it.kind === "room" ? "/reserver" : "/tourisme"}` }]
      : ev === "refused"
        ? [{ label: l === "en" ? "Message us on WhatsApp" : "Nous écrire sur WhatsApp", href: `https://wa.me/${hotel.whatsapp}`, primary: true }, { label: l === "en" ? "See other dates" : "Voir d’autres dates", href: `${site}${l === "en" ? "/en" : ""}${it.kind === "room" ? "/reserver" : "/tourisme"}` }]
        : [{ label: l === "en" ? "Message us on WhatsApp" : "Nous écrire sur WhatsApp", href: `https://wa.me/${hotel.whatsapp}`, primary: true }, ...(ev === "confirmed" ? [{ label: l === "en" ? "Directions" : "Itinéraire", href: hotel.mapsUrl }] : [])];
  const greetingOf = (l: Lang) => (l === "en" ? `Hello ${it.name},` : `Bonjour ${it.name},`);
  const signOf = (l: Lang) => (l === "en" ? "The Hôtel Mavilla team" : "L’équipe de l’Hôtel Mavilla");
  const noteIn = (l: Lang) => (ev === "message" && l !== first ? "" : note);
  const textOf = (l: Lang) =>
    [greetingOf(l), "", copyOf(ev, it.kind, l).text, noteIn(l), "", `${l === "en" ? "Reference" : "Référence"} : ${it.ref}`, ...it.rows[l].map(([a, b]) => `${a} : ${typeof b === "string" ? b : ""}`), "", signOf(l), `${hotel.phones.join(" · ")} · WhatsApp https://wa.me/${hotel.whatsapp}`]
      .filter((x, i, a) => x !== "" || a[i - 1] !== "")
      .join("\n");
  const mailOf = (l: Lang): Email => {
    const c = copyOf(ev, it.kind, l);
    const kindLabel = it.kind === "room" ? (l === "en" ? "booking" : "réservation") : l === "en" ? "tour" : "circuit";
    return {
      lang: l,
      preheader: note || c.text,
      title: c.title,
      reference: it.ref,
      greeting: greetingOf(l),
      paragraphs: c.text ? [c.text] : [],
      quote: noteIn(l) ? { label: l === "en" ? "A word from the reception" : "Un mot de la réception", text: note } : undefined,
      rows: [...it.rows[l], ...practical(ev, it, l)],
      total: ev === "confirmed" ? [l === "en" ? `Total for your ${kindLabel}` : `Total de votre ${kindLabel}`, fcfa(it.total)] : undefined,
      buttons: buttonsOf(l),
      closing: [signOf(l)],
    };
  };

  if (hasEmail(it.email)) {
    const other: Lang = first === "en" ? "fr" : "en";
    sent = await sendMail({
      to: it.email,
      replyTo: hotel.email,
      subject: `${copyOf(ev, it.kind, first).subject} · ${copyOf(ev, it.kind, other).subject} · ${it.ref}`,
      text: `${textOf(first)}\n\n----- ${first === "en" ? "Version française" : "English version"} -----\n\n${textOf(other)}`,
      html: bilingual(first, mailOf),
    });
  }

  const label = ev === "completed" ? (it.kind === "room" ? "Séjour terminé" : "Circuit terminé") : HOTEL_LABEL[ev];
  const outcome = !hasEmail(it.email)
    ? "Ce client n’a pas d’adresse e-mail : prévenez-le par téléphone ou WhatsApp."
    : sent
      ? `Le client a reçu un e-mail${it.lang === "en" ? " en anglais" : ""}.`
      : "Attention : l’e-mail au client n’a pas pu partir. Prévenez-le par téléphone ou WhatsApp.";
  const subject = `${sent || !hasEmail(it.email) ? label : `${label}, e-mail client non parti`} ${it.ref} · ${it.name}`;
  await notifyHotel(
    subject,
    `${label} ${it.ref}\n${it.name} · ${it.email} · ${it.phone}\n${outcome}${note ? `\n\nMessage au client :\n${note}` : ""}`,
    hasEmail(it.email) ? it.email : undefined,
    emailHtml({
      lang: "fr",
      preheader: outcome,
      title: label,
      reference: it.ref,
      paragraphs: [outcome],
      quote: note ? { label: sent ? "Message envoyé au client" : "Message prévu pour le client", text: note } : undefined,
      rows: [...it.rows.fr, ["Client", it.name], ["E-mail", hasEmail(it.email) ? mailto(it.email) : false], ["Téléphone", tel(it.phone)]],
      buttons: [
        { label: "Ouvrir le back office", href: `${site}/admin/${it.kind === "room" ? "reservations" : "circuits"}`, primary: true },
        ...(whatsappHref(it.phone) ? [{ label: "Écrire au client sur WhatsApp", href: whatsappHref(it.phone) }] : []),
      ],
    }),
  );
  return sent;
}
