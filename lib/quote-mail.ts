import { hotel } from "@/lib/hotel";
import { isISODate, longDate } from "@/lib/pricing";
import type { Email } from "@/lib/email";
import type { Lang } from "@/lib/i18n";

export const EVENT_EN: Record<string, string> = { Mariage: "Wedding", Anniversaire: "Birthday", Séminaire: "Seminar", Conférence: "Conference", Formation: "Training day", Réunion: "Meeting", Réception: "Reception", Autre: "Other" };
const UNSURE = "À conseiller";

export type Quote = { name: string; phone: string; message: string; event_type: string; event_date: string; guests: number; venue: string };

const quoteRows = (d: Quote, l: Lang): [string, string][] =>
  [
    [l === "en" ? "Event" : "Événement", l === "en" ? EVENT_EN[d.event_type] ?? d.event_type : d.event_type],
    ["Date", isISODate(d.event_date) ? longDate(d.event_date, l) : l === "en" ? "To be set" : "À définir"],
    [l === "en" ? "Guests" : "Invités", d.guests ? String(d.guests) : l === "en" ? "To be set" : "À définir"],
    [l === "en" ? "Venue" : "Salle", !d.venue || d.venue === UNSURE ? (l === "en" ? "We will advise you" : "Nous vous conseillons") : d.venue],
  ];

export const quoteMail = (d: Quote, l: Lang): Email => ({
  lang: l,
  preheader: l === "en" ? "We are preparing your proposal and will call you back within 24 hours." : "Nous préparons votre proposition et vous rappelons sous 24 heures.",
  title: l === "en" ? "Quote request received" : "Demande de devis reçue",
  greeting: l === "en" ? `Hello ${d.name},` : `Bonjour ${d.name},`,
  paragraphs: [
    l === "en"
      ? "Thank you for thinking of Hôtel Mavilla for your event. Here is a summary of your request."
      : "Merci d’avoir pensé à l’Hôtel Mavilla pour votre événement. Voici le récapitulatif de votre demande.",
    l === "en"
      ? `We are preparing a priced proposal and will call you back within 24 hours on ${d.phone}.`
      : `Nous préparons une proposition chiffrée et vous rappelons sous 24 heures au ${d.phone}.`,
  ],
  rows: quoteRows(d, l),
  quote: { label: l === "en" ? "Your project" : "Votre projet", text: d.message },
  buttons: [{ label: l === "en" ? "Message us on WhatsApp" : "Nous écrire sur WhatsApp", href: `https://wa.me/${hotel.whatsapp}`, primary: true }],
  closing: [l === "en" ? "See you soon," : "À très bientôt,", "Hôtel Mavilla"],
});

export const quoteText = (d: Quote, l: Lang) =>
  `${l === "en" ? `Hello ${d.name},` : `Bonjour ${d.name},`}\n\n${l === "en" ? "We have received your quote request:" : "Nous avons bien reçu votre demande de devis :"}\n\n${quoteRows(d, l).map(([k, v]) => `${k} : ${v}`).join("\n")}\n\n${d.message}\n\n${l === "en" ? "We will call you back within 24 hours." : "Nous vous rappelons sous 24 heures."}\n\nHôtel Mavilla, ${hotel.address}\n${hotel.phones.join(" · ")}`;
