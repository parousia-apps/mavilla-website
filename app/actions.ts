"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { locked, run } from "@/lib/db";
import { availability, getTours, roomFree, roomFreeArgs, type Room } from "@/lib/data";
import { isISODate, makeRef, nightsBetween, roomQuote, todayISO, tourQuote, frDate } from "@/lib/pricing";
import { fcfa, hotel } from "@/lib/hotel";
import { notifyHotel, sendMail } from "@/lib/mail";
import { isHuman, tooMany } from "@/lib/guard";
import { refToken } from "@/lib/auth";
import { href, type Lang } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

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
      `INSERT INTO bookings (ref,room_id,check_in,check_out,guests,nights,unit_price,discount,total,name,email,phone,country,arrival_time,airport_pickup,notes)
       SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE ${roomFree}`,
      [ref, room.id, d.check_in, d.check_out, d.guests, nights, room.price, q.discount, q.total, d.name, d.email, d.phone, d.country, d.arrival_time, d.airport_pickup ? 1 : 0, d.notes, ...roomFreeArgs(room.id, d.check_in, d.check_out)],
    ),
  );
  if (!saved.rowsAffected) return { error: en ? `The last ${room.name} has just been booked. Choose another room or other dates.` : `La dernière ${room.name} vient d’être réservée. Choisissez une autre chambre ou d’autres dates.`, values };

  const summary = [
    `Référence : ${ref}`,
    `Chambre : ${room.name}`,
    `Du ${frDate(d.check_in)} au ${frDate(d.check_out)} (${nights} nuit${nights > 1 ? "s" : ""}), ${d.guests} personne${d.guests > 1 ? "s" : ""}`,
    `Total estimé : ${fcfa(q.total)}${q.discount ? ` (remise de ${fcfa(q.discount)} incluse)` : ""}, petit-déjeuner compris`,
  ].join("\n");
  await notifyHotel(
    `Nouvelle réservation ${ref} · ${room.name}`,
    `${summary}${en ? "\nClient anglophone" : ""}\n\nClient : ${d.name}\n${d.email}\n${d.phone}\n${d.country}\nHeure d’arrivée : ${d.arrival_time || "non précisée"}\nNavette aéroport : ${d.airport_pickup ? "oui" : "non"}\n\n${d.notes}`,
    d.email,
  );
  await sendMail(
    en
      ? {
          to: d.email,
          subject: `Your booking request ${ref} · Hôtel Mavilla`,
          text: `Hello ${d.name},\n\nWe have received your request:\n\nReference: ${ref}\nRoom: ${room.name}\nFrom ${d.check_in} to ${d.check_out} (${nights} night${nights > 1 ? "s" : ""}), ${d.guests} guest${d.guests > 1 ? "s" : ""}\nEstimated total: ${fcfa(q.total)}, breakfast included\n\nThe hotel will confirm your room by phone or email. Payment is made at the hotel.\n\nHôtel Mavilla, ${hotel.address}\n${hotel.phones.join(" · ")}`,
        }
      : {
          to: d.email,
          subject: `Votre demande de réservation ${ref} · Hôtel Mavilla`,
          text: `Bonjour ${d.name},\n\nNous avons bien reçu votre demande :\n\n${summary}\n\nL’hôtel vous confirme la chambre par téléphone ou par e-mail. Le règlement se fait sur place.\n\nHôtel Mavilla, ${hotel.address}\n${hotel.phones.join(" · ")}`,
        },
  );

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
    `INSERT INTO tour_bookings (ref,tour_ids,date,people,subtotal,discount,total,pickup,language,name,email,phone,notes)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [ref, JSON.stringify(chosen.map((t) => t.id)), d.date, d.people, q.subtotal, q.discount, q.total, d.pickup, d.language, d.name, d.email, d.phone, d.notes],
  );
  const summary = `Référence : ${ref}\nÉtapes : ${chosen.map((t) => t.region).join(", ")}\nDate : ${frDate(d.date)}\nPersonnes : ${d.people}\nTotal indicatif : ${fcfa(q.total)}`;
  await notifyHotel(`Circuit ${ref} · ${chosen.map((t) => t.region).join(", ")}`, `${summary}\n\n${d.name}\n${d.email}\n${d.phone}\nLangue : ${d.language}\n\n${d.notes}`, d.email);
  await sendMail(lang === "en" ? {
    to: d.email,
    subject: `Your tour ${ref} · Hôtel Mavilla`,
    text: `Hello ${d.name},\n\nThank you for your tour request:\n\nReference: ${ref}\nStops: ${chosen.map((t) => t.region).join(", ")}\nDate: ${d.date}\nGuests: ${d.people}\nIndicative total: ${fcfa(q.total)}\n\nOur team will contact you to set the departure time and confirm the price.\n\nHôtel Mavilla Tourisme\n${hotel.phones.join(" · ")}`,
  } : {
    to: d.email,
    subject: `Votre circuit ${ref} · Hôtel Mavilla`,
    text: `Bonjour ${d.name},\n\nMerci pour votre demande de circuit :\n\n${summary}\n\nNotre équipe vous recontacte pour fixer l’heure de départ et confirmer le tarif.\n\nHôtel Mavilla Tourisme\n${hotel.phones.join(" · ")}`,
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
  if (!parsed.success) return fail(parsed.error, values, lang);
  const d = parsed.data;
  if (d.kind === "event" && d.phone.length < 6) return { error: tr(lang, "Certains champs sont à corriger."), fields: { phone: tr(lang, "Un numéro nous aide à vous rappeler vite") }, values };
  await run(
    `INSERT INTO messages (kind,subject,name,email,phone,message,event_type,event_date,guests) VALUES (?,?,?,?,?,?,?,?,?)`,
    [d.kind, d.subject, d.name, d.email, d.phone, d.message, d.event_type, d.event_date, d.guests],
  );
  const title = d.kind === "event" ? `Demande de devis · ${d.event_type || "événement"}` : `Message · ${d.subject || "contact"}`;
  await notifyHotel(
    title,
    `${lang === "en" ? "Message en anglais\n" : ""}${d.name}\n${d.email}\n${d.phone}\n${d.kind === "event" ? `Événement : ${d.event_type}, le ${d.event_date || "?"}, ${d.guests || "?"} invités\n` : ""}\n${d.message}`,
    d.email,
  );
  return { ok: true };
}
