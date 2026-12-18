"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { locked, run } from "@/lib/db";
import { availability, getTours, roomFree, roomFreeArgs, type Room } from "@/lib/data";
import { isISODate, makeRef, nightsBetween, roomQuote, todayISO, tourQuote, frDate, longDate } from "@/lib/pricing";
import { fcfa, hotel } from "@/lib/hotel";
import { notifyHotel, sendMail } from "@/lib/mail";
import { bilingual, emailHtml, mailto, site, tel, whatsappHref, type Button, type Email } from "@/lib/email";
import { isHuman, tooMany } from "@/lib/guard";
import { refToken } from "@/lib/auth";
import { href, type Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { EVENT_EN, quoteMail, quoteText } from "@/lib/quote-mail";

const EN: Record<string, string> = {
  "La vérification anti-robot n’a pas abouti. Cochez la case puis renvoyez le formulaire.": "The anti-robot check did not go through. Tick the box and send the form again.",
  "Certains champs sont à corriger.": "Some fields need correcting.",
  "Indiquez votre nom": "Enter your name",
  "Adresse e-mail invalide": "Invalid email address",
  "Indiquez un numéro joignable, avec l’indicatif": "Enter a phone number we can reach, with the country code",
  "Date d’arrivée invalide": "Invalid check-in date",
  "Date de départ invalide": "Invalid check-out date",
  "L’arrivée ne peut pas être passée": "Check-in cannot be in the past",
  "Le départ doit suivre l’arrivée": "Check-out must be after check-in",
  "60 nuits maximum en ligne, écrivez-nous au-delà": "60 nights maximum online, write to us for longer stays",
  "Trop de demandes en peu de temps. Réessayez dans une heure ou appelez l’hôtel.": "Too many requests in a short time. Try again in an hour or call the hotel.",
  "Cette chambre n’existe plus.": "This room is no longer available.",
  "Choisissez au moins une étape": "Choose at least one stop",
  "Choisissez une date": "Choose a date",
  "Une personne au moins": "At least one person",
  "Au-delà de 60 personnes, écrivez-nous": "For more than 60 people, write to us",
  "Choisissez une date à partir de demain": "Choose a date from tomorrow onwards",
  "Trop de demandes en peu de temps. Réessayez dans une heure.": "Too many requests in a short time. Try again in an hour.",
  "Ces étapes ne sont plus proposées.": "These stops are no longer offered.",
  "Votre message est un peu court": "Your message is a little short",
  "Trop de messages en peu de temps. Réessayez plus tard ou appelez-nous.": "Too many messages in a short time. Try again later or call us.",
  "Un numéro nous aide à vous rappeler vite": "A phone number helps us call you back quickly",
};
const tr = (lang: Lang, msg: string) => (lang === "en" ? EN[msg] ?? msg : msg);

const robot = "La vérification anti-robot n’a pas abouti. Cochez la case puis renvoyez le formulaire.";

export type FormState = { ok?: boolean; error?: string; fields?: Record<string, string>; values?: Record<string, string> };

const contactFields = {
  name: z.string().trim().min(2, "Indiquez votre nom").max(120),
  email: z.string().trim().email("Adresse e-mail invalide").max(160),
  phone: z.string().trim().min(6, "Indiquez un numéro joignable, avec l’indicatif").max(40),
};

function fail(err: z.ZodError, values: Record<string, string>, lang: Lang): FormState {
  const fields: Record<string, string> = {};
  for (const i of err.issues) fields[String(i.path[0])] ??= tr(lang, i.message);
  return { error: tr(lang, "Certains champs sont à corriger."), fields, values };
}

const entries = (fd: FormData) => Object.fromEntries([...fd.entries()].map(([k, v]) => [k, String(v)]));

/* ---------- chambre ---------- */

const bookingSchema = z
  .object({
    room: z.coerce.number().int().positive(),
    check_in: z.string().refine(isISODate, "Date d’arrivée invalide"),
    check_out: z.string().refine(isISODate, "Date de départ invalide"),
    guests: z.coerce.number().int().min(1).max(3),
    ...contactFields,
    country: z.string().trim().max(80).default(""),
    arrival_time: z.string().trim().max(20).default(""),
    airport_pickup: z.string().optional(),
    notes: z.string().trim().max(1000).default(""),
    website: z.string().max(0).optional(),
  })
  .refine((d) => d.check_in >= todayISO(), { path: ["check_in"], message: "L’arrivée ne peut pas être passée" })
  .refine((d) => d.check_out > d.check_in, { path: ["check_out"], message: "Le départ doit suivre l’arrivée" })
  .refine((d) => nightsBetween(d.check_in, d.check_out) <= 60, { path: ["check_out"], message: "60 nuits maximum en ligne, écrivez-nous au-delà" });

export async function bookRoom(_: FormState, fd: FormData): Promise<FormState> {
  const lang = await getLang();
  const en = lang === "en";
  const values = entries(fd);
  if (values.website) return { ok: true };
  if (!(await isHuman(fd))) return { error: tr(lang, robot), values };
  if (await tooMany("book", 5, 60 * 60_000)) return { error: tr(lang, "Trop de demandes en peu de temps. Réessayez dans une heure ou appelez l’hôtel."), values };
  const parsed = bookingSchema.safeParse(values);
  if (!parsed.success) return fail(parsed.error, values, lang);
  const d = parsed.data;

  const rooms = await availability(d.check_in, d.check_out);
  const room = rooms.find((r) => r.id === d.room) as (Room & { left: number }) | undefined;
  if (!room) return { error: tr(lang, "Cette chambre n’existe plus."), values };
  if (room.left < 1) return { error: en ? `No ${room.name} left on these dates. Choose another room or other dates.` : `Plus de ${room.name} libre à ces dates. Choisissez une autre chambre ou d’autres dates.`, values };
  if (d.guests > room.capacity) return { error: en ? `The ${room.name} sleeps ${room.capacity} at most.` : `La ${room.name} accueille ${room.capacity} personnes au plus.`, values };

  const nights = nightsBetween(d.check_in, d.check_out);
  const q = roomQuote(room.price, nights);
  const ref = makeRef("MV");
  const saved = await locked(room.id, (exec) =>
    exec(
      `INSERT INTO bookings (ref,room_id,check_in,check_out,guests,nights,unit_price,discount,total,name,email,phone,country,arrival_time,airport_pickup,notes,lang)
       SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE ${roomFree}`,
      [ref, room.id, d.check_in, d.check_out, d.guests, nights, room.price, q.discount, q.total, d.name, d.email, d.phone, d.country, d.arrival_time, d.airport_pickup ? 1 : 0, d.notes, lang, ...roomFreeArgs(room.id, d.check_in, d.check_out)],
    ),
  );
  if (!saved.rowsAffected) return { error: en ? `The last ${room.name} has just been booked. Choose another room or other dates.` : `La dernière ${room.name} vient d’être réservée. Choisissez une autre chambre ou d’autres dates.`, values };

  const summary = [
    `Référence : ${ref}`,
    `Chambre : ${room.name}`,
    `Du ${frDate(d.check_in)} au ${frDate(d.check_out)} (${nights} nuit${nights > 1 ? "s" : ""}), ${d.guests} personne${d.guests > 1 ? "s" : ""}`,
    `Total estimé : ${fcfa(q.total)}${q.discount ? ` (remise de ${fcfa(q.discount)} incluse)` : ""}, petit-déjeuner compris`,
  ].join("\n");
  after(() => notifyHotel(
    `Nouvelle réservation ${ref} · ${room.name}`,
    `${summary}${en ? "\nClient anglophone" : ""}\n\nClient : ${d.name}\n${d.email}\n${d.phone}\n${d.country}\nHeure d’arrivée : ${d.arrival_time || "non précisée"}\nNavette aéroport : ${d.airport_pickup ? "oui" : "non"}\n\n${d.notes}`,
    d.email,
    emailHtml({
      lang: "fr",
      preheader: `${room.name}, du ${frDate(d.check_in)} au ${frDate(d.check_out)}, ${d.name}`,
      title: "Nouvelle réservation",
      reference: ref,
      rows: [
        ["Chambre", room.name],
        ["Arrivée", longDate(d.check_in, "fr")],
        ["Départ", longDate(d.check_out, "fr")],
        ["Séjour", `${nights} nuit${nights > 1 ? "s" : ""}, ${d.guests} personne${d.guests > 1 ? "s" : ""}`],
        ["Client", d.name],
        ["E-mail", mailto(d.email)],
        ["Téléphone", tel(d.phone)],
        ["Pays", d.country],
        ["Heure d’arrivée", d.arrival_time || "Non précisée"],
        ["Navette aéroport", d.airport_pickup ? "Oui, à prévoir" : "Non"],
        ["Langue", en ? "Anglais" : "Français"],
      ],
      total: ["Total estimé", fcfa(q.total), q.discount ? `Remise long séjour de ${fcfa(q.discount)} incluse` : "Petit-déjeuner compris"],
      quote: d.notes ? { label: "Demande du client", text: d.notes } : undefined,
      buttons: [
        { label: "Ouvrir le back office", href: `${site}/admin/reservations`, primary: true },
        ...(whatsappHref(d.phone) ? [{ label: "Écrire au client sur WhatsApp", href: whatsappHref(d.phone) }] : []),
      ] as Button[],
    }),
  ).catch((err) => console.error("[mail] copie hôtel", err?.code ?? err)));
  const guestBooking = (l: Lang): Email => ({
      lang: l,
      preheader: l === "en" ? `${room.name}, ${longDate(d.check_in, "en")} to ${longDate(d.check_out, "en")}` : `${room.name}, du ${longDate(d.check_in, "fr")} au ${longDate(d.check_out, "fr")}`,
      title: l === "en" ? "Booking request received, awaiting confirmation" : "Demande reçue, en attente de confirmation",
      reference: ref,
      greeting: l === "en" ? `Hello ${d.name},` : `Bonjour ${d.name},`,
      paragraphs: [
        l === "en"
          ? "Thank you for choosing Hôtel Mavilla. Your booking is not confirmed yet: the front desk is checking availability."
          : "Merci d’avoir choisi l’Hôtel Mavilla. Votre réservation n’est pas encore confirmée : la réception vérifie la disponibilité.",
        l === "en"
          ? "You will receive a second email very soon telling you whether your room is confirmed or not. No need to do anything in the meantime."
          : "Vous recevrez très vite un second e-mail qui vous dira si votre chambre est confirmée ou non. Vous n’avez rien à faire d’ici là.",
      ],
      rows: [
        [l === "en" ? "Status" : "Statut", l === "en" ? "Awaiting confirmation" : "En attente de confirmation"],
        [l === "en" ? "Room" : "Chambre", room.name],
        [l === "en" ? "Check-in" : "Arrivée", `${longDate(d.check_in, l)}, ${l === "en" ? "from" : "dès"} ${l === "en" ? hotel.checkIn.replace(" h", ":00") : hotel.checkIn}`],
        [l === "en" ? "Check-out" : "Départ", `${longDate(d.check_out, l)}, ${l === "en" ? "by" : "avant"} ${l === "en" ? hotel.checkOut.replace(" h", ":00") : hotel.checkOut}`],
        [l === "en" ? "Stay" : "Séjour", l === "en" ? `${nights} night${nights > 1 ? "s" : ""}, ${d.guests} guest${d.guests > 1 ? "s" : ""}` : `${nights} nuit${nights > 1 ? "s" : ""}, ${d.guests} personne${d.guests > 1 ? "s" : ""}`],
        [l === "en" ? "Airport shuttle" : "Navette aéroport", d.airport_pickup ? (l === "en" ? "Yes, free of charge" : "Oui, offerte") : false],
      ],
      total: [
        l === "en" ? "Estimated total" : "Total estimé",
        fcfa(q.total),
        q.discount ? (l === "en" ? `Long-stay discount of ${fcfa(q.discount)} included` : `Remise long séjour de ${fcfa(q.discount)} incluse`) : l === "en" ? "Breakfast included" : "Petit-déjeuner compris",
      ],
      quote: d.notes ? { label: l === "en" ? "Your request" : "Votre demande", text: d.notes } : undefined,
      buttons: [
        { label: l === "en" ? "Message us on WhatsApp" : "Nous écrire sur WhatsApp", href: `https://wa.me/${hotel.whatsapp}`, primary: true },
        { label: l === "en" ? "Directions" : "Itinéraire", href: hotel.mapsUrl },
      ],
      closing: [l === "en" ? "No online payment: you pay at the hotel on arrival.\nSee you soon in Cotonou," : "Aucun paiement en ligne : vous réglez sur place, à l’arrivée.\nÀ très bientôt à Cotonou,", "L’équipe de l’Hôtel Mavilla"],
    });
  const textFr = `Bonjour ${d.name},\n\nNous avons bien reçu votre demande :\n\n${summary}\n\nVotre réservation n’est pas encore confirmée. Vous recevrez un second e-mail qui vous dira si votre chambre est confirmée ou non. Le règlement se fait sur place.\n\nHôtel Mavilla, ${hotel.address}\n${hotel.phones.join(" · ")}`;
  const textEn = `Hello ${d.name},\n\nWe have received your request:\n\nReference: ${ref}\nRoom: ${room.name}\nFrom ${d.check_in} to ${d.check_out} (${nights} night${nights > 1 ? "s" : ""}), ${d.guests} guest${d.guests > 1 ? "s" : ""}\nEstimated total: ${fcfa(q.total)}, breakfast included\n\nYour booking is not confirmed yet. You will receive a second email telling you whether your room is confirmed or not. Payment is made at the hotel.\n\nHôtel Mavilla, ${hotel.address}\n${hotel.phones.join(" · ")}`;
  await sendMail({
    to: d.email,
    subject: en
      ? `Booking request ${ref} received, awaiting confirmation · Demande reçue, en attente de confirmation`
      : `Demande ${ref} reçue, en attente de confirmation · Booking request received, awaiting confirmation`,
    text: en ? `${textEn}\n\n----- Version française -----\n\n${textFr}` : `${textFr}\n\n----- English version -----\n\n${textEn}`,
    html: bilingual(lang, guestBooking),
  });

  redirect(href(lang, `/reserver/confirmation/${ref}?t=${refToken(ref)}`));
}

/* ---------- circuits ---------- */

const tourSchema = z
  .object({
    tours: z.array(z.coerce.number().int().positive()).min(1, "Choisissez au moins une étape"),
    date: z.string().refine(isISODate, "Choisissez une date"),
    people: z.coerce.number().int().min(1, "Une personne au moins").max(60, "Au-delà de 60 personnes, écrivez-nous"),
    pickup: z.enum(["hotel", "autre"]).default("hotel"),
    language: z.enum(["fr", "en"]).default("fr"),
    ...contactFields,
    notes: z.string().trim().max(1000).default(""),
  })
  .refine((d) => d.date > todayISO(), { path: ["date"], message: "Choisissez une date à partir de demain" });

export async function bookTour(_: FormState, fd: FormData): Promise<FormState> {
  const lang = await getLang();
  const values = entries(fd);
  if (fd.get("website")) return { ok: true };
  if (!(await isHuman(fd))) return { error: tr(lang, robot), values };
  if (await tooMany("tour", 5, 60 * 60_000)) return { error: tr(lang, "Trop de demandes en peu de temps. Réessayez dans une heure."), values };
  const parsed = tourSchema.safeParse({ ...values, tours: fd.getAll("tours").map(String) });
  if (!parsed.success) return fail(parsed.error, values, lang);
  const d = parsed.data;
  const all = await getTours();
  const chosen = all.filter((t) => d.tours.includes(t.id));
  if (!chosen.length) return { error: tr(lang, "Ces étapes ne sont plus proposées."), values };
  const q = tourQuote(chosen.map((t) => t.price), d.people);
  const ref = makeRef("TR");
  await run(
    `INSERT INTO tour_bookings (ref,tour_ids,date,people,subtotal,discount,total,pickup,language,name,email,phone,notes,lang)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [ref, JSON.stringify(chosen.map((t) => t.id)), d.date, d.people, q.subtotal, q.discount, q.total, d.pickup, d.language, d.name, d.email, d.phone, d.notes, lang],
  );
  const summary = `Référence : ${ref}\nÉtapes : ${chosen.map((t) => t.region).join(", ")}\nDate : ${frDate(d.date)}\nPersonnes : ${d.people}\nTotal indicatif : ${fcfa(q.total)}`;
  const stops = chosen.map((t) => t.region).join(", ");
  after(() => notifyHotel(
    `Circuit ${ref} · ${stops}`,
    `${summary}\n\n${d.name}\n${d.email}\n${d.phone}\nLangue : ${d.language}\n\n${d.notes}`,
    d.email,
    emailHtml({
      lang: "fr",
      preheader: `${stops}, le ${frDate(d.date)}, ${d.people} personne${d.people > 1 ? "s" : ""}`,
      title: "Nouvelle demande de circuit",
      reference: ref,
      rows: [
        ["Étapes", stops],
        ["Date", longDate(d.date, "fr")],
        ["Personnes", String(d.people)],
        ["Départ", d.pickup === "hotel" ? "Depuis l’hôtel" : "Autre lieu, à convenir"],
        ["Langue du guide", d.language === "en" ? "Anglais" : "Français"],
        ["Client", d.name],
        ["E-mail", mailto(d.email)],
        ["Téléphone", tel(d.phone)],
      ],
      total: ["Total indicatif", fcfa(q.total), q.discount ? `Remise forfait de ${fcfa(q.discount)} incluse` : undefined],
      quote: d.notes ? { label: "Message du client", text: d.notes } : undefined,
      buttons: [
        { label: "Ouvrir le back office", href: `${site}/admin/circuits`, primary: true },
        ...(whatsappHref(d.phone) ? [{ label: "Écrire au client sur WhatsApp", href: whatsappHref(d.phone) }] : []),
      ] as Button[],
    }),
  ).catch((err) => console.error("[mail] copie hôtel", err?.code ?? err)));
  const guestTour = (l: Lang): Email => ({
      lang: l,
      preheader: l === "en" ? `${stops}, ${longDate(d.date, "en")}` : `${stops}, le ${longDate(d.date, "fr")}`,
      title: l === "en" ? "Tour request received, awaiting confirmation" : "Demande de circuit reçue, en attente de confirmation",
      reference: ref,
      greeting: l === "en" ? `Hello ${d.name},` : `Bonjour ${d.name},`,
      paragraphs: [
        l === "en"
          ? "Thank you for your tour request. It is not confirmed yet: our team is checking the guide and transport for that day."
          : "Merci pour votre demande. Elle n’est pas encore confirmée : notre équipe vérifie la disponibilité du guide et du transport ce jour-là.",
        l === "en"
          ? "You will receive a second email telling you whether your tour is confirmed or not, with the departure time."
          : "Vous recevrez un second e-mail qui vous dira si votre circuit est confirmé ou non, avec l’heure de départ.",
      ],
      rows: [
        [l === "en" ? "Status" : "Statut", l === "en" ? "Awaiting confirmation" : "En attente de confirmation"],
        [l === "en" ? "Stops" : "Étapes", stops],
        ["Date", longDate(d.date, l)],
        [l === "en" ? "Guests" : "Personnes", String(d.people)],
      ],
      total: [l === "en" ? "Indicative total" : "Total indicatif", fcfa(q.total), q.discount ? (l === "en" ? `Package discount of ${fcfa(q.discount)} included` : `Remise forfait de ${fcfa(q.discount)} incluse`) : undefined],
      buttons: [{ label: l === "en" ? "Message us on WhatsApp" : "Nous écrire sur WhatsApp", href: `https://wa.me/${hotel.whatsapp}`, primary: true }],
      closing: [l === "en" ? "See you soon," : "À très bientôt,", "Hôtel Mavilla Tourisme"],
    });
  const textFr = `Bonjour ${d.name},\n\nMerci pour votre demande de circuit :\n\n${summary}\n\nVotre circuit n’est pas encore confirmé. Vous recevrez un second e-mail qui vous dira s’il est confirmé ou non, avec l’heure de départ.\n\nHôtel Mavilla Tourisme\n${hotel.phones.join(" · ")}`;
  const textEn = `Hello ${d.name},\n\nThank you for your tour request:\n\nReference: ${ref}\nStops: ${chosen.map((t) => t.region).join(", ")}\nDate: ${d.date}\nGuests: ${d.people}\nIndicative total: ${fcfa(q.total)}\n\nYour tour is not confirmed yet. You will receive a second email telling you whether it is confirmed or not, with the departure time.\n\nHôtel Mavilla Tourisme\n${hotel.phones.join(" · ")}`;
  await sendMail({
    to: d.email,
    subject: lang === "en"
      ? `Tour request ${ref} received, awaiting confirmation · Demande de circuit reçue, en attente de confirmation`
      : `Circuit ${ref} reçu, en attente de confirmation · Tour request received, awaiting confirmation`,
    text: lang === "en" ? `${textEn}\n\n----- Version française -----\n\n${textFr}` : `${textFr}\n\n----- English version -----\n\n${textEn}`,
    html: bilingual(lang, guestTour),
  });
  return { ok: true, values: { ref, total: String(q.total) } };
}

/* ---------- contact & devis ---------- */

const messageSchema = z.object({
  kind: z.enum(["contact", "event"]).default("contact"),
  subject: z.string().trim().max(80).default(""),
  name: contactFields.name,
  email: contactFields.email,
  phone: z.string().trim().max(40).default(""),
  message: z.string().trim().min(10, "Votre message est un peu court").max(3000),
  event_type: z.string().trim().max(60).default(""),
  venue: z.string().trim().max(60).default(""),
  event_date: z.string().trim().max(10).default(""),
  guests: z.coerce.number().int().min(0).max(2000).default(0),
});

export async function sendMessage(_: FormState, fd: FormData): Promise<FormState> {
  const lang = await getLang();
  const values = entries(fd);
  if (values.website) return { ok: true };
  if (!(await isHuman(fd))) return { error: tr(lang, robot), values };
  if (await tooMany("msg", 6, 60 * 60_000)) return { error: tr(lang, "Trop de messages en peu de temps. Réessayez plus tard ou appelez-nous."), values };
  const parsed = messageSchema.safeParse(values);
  const noPhone = values.kind === "event" && (values.phone || "").trim().length < 6;
  if (!parsed.success || noPhone) {
    const out: FormState = parsed.success ? { error: tr(lang, "Certains champs sont à corriger."), fields: {}, values } : fail(parsed.error, values, lang);
    if (noPhone) out.fields = { ...out.fields, phone: tr(lang, "Un numéro nous aide à vous rappeler vite") };
    return out;
  }
  const d = parsed.data;
  await run(
    `INSERT INTO messages (kind,subject,name,email,phone,message,event_type,event_date,guests) VALUES (?,?,?,?,?,?,?,?,?)`,
    [d.kind, d.subject, d.name, d.email, d.phone, d.venue ? `Salle souhaitée : ${d.venue}\n\n${d.message}` : d.message, d.event_type, d.event_date, d.guests],
  );
  const title = d.kind === "event" ? `Demande de devis · ${d.event_type || "événement"}` : `Message · ${d.subject || "contact"}`;
  if (d.kind === "event") await sendMail({
    to: d.email,
    subject: lang === "en"
      ? `Quote request received: ${EVENT_EN[d.event_type] ?? d.event_type} · Demande de devis reçue : ${d.event_type}`
      : `Demande de devis reçue : ${d.event_type} · Quote request received: ${EVENT_EN[d.event_type] ?? d.event_type}`,
    text: lang === "en" ? `${quoteText(d, "en")}\n\n----- Version française -----\n\n${quoteText(d, "fr")}` : `${quoteText(d, "fr")}\n\n----- English version -----\n\n${quoteText(d, "en")}`,
    html: bilingual(lang, (l) => quoteMail(d, l)),
  });
  const hotelCopy = () => notifyHotel(
    title,
    `${lang === "en" ? "Message en anglais\n" : ""}${d.name}\n${d.email}\n${d.phone}\n${d.kind === "event" ? `Événement : ${d.event_type}, le ${d.event_date || "?"}, ${d.guests || "?"} invités${d.venue ? `, salle : ${d.venue}` : ""}\n` : ""}\n${d.message}`,
    d.email,
    emailHtml({
      lang: "fr",
      preheader: `${d.name} : ${d.message.slice(0, 90)}`,
      title: d.kind === "event" ? "Nouvelle demande de devis" : "Nouveau message",
      rows: [
        ["Objet", d.kind === "event" ? d.event_type || "Événement" : d.subject || "Contact"],
        ["Date de l’événement", d.kind === "event" && isISODate(d.event_date) ? longDate(d.event_date, "fr") : false],
        ["Invités", d.kind === "event" && d.guests ? String(d.guests) : false],
        ["Salle souhaitée", d.kind === "event" && d.venue ? d.venue : false],
        ["Nom", d.name],
        ["E-mail", mailto(d.email)],
        ["Téléphone", d.phone ? tel(d.phone) : false],
        ["Langue", lang === "en" ? "Anglais" : false],
      ],
      quote: { label: "Message", text: d.message },
      buttons: [
        { label: "Répondre par e-mail", href: `mailto:${d.email}`, primary: true },
        ...(whatsappHref(d.phone) ? [{ label: "Écrire sur WhatsApp", href: whatsappHref(d.phone) }] : []),
      ] as Button[],
    }),
  );
  if (d.kind === "event") after(() => hotelCopy().catch((err) => console.error("[mail] copie hôtel", err?.code ?? err)));
  else await hotelCopy();
  return { ok: true };
}
