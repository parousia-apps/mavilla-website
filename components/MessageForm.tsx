"use client";

import Turnstile from "./Turnstile";
import { useActionState } from "react";
import { usePathname } from "next/navigation";
import { langOf } from "@/lib/i18n";
import { sendMessage, type FormState } from "@/app/actions";
import Field, { Honeypot } from "./Field";
import s from "@/app/(site)/pages.module.css";

const subjects = [["Réservation", "Booking"], ["Restaurant", "Restaurant"], ["Salles et événements", "Venues and events"], ["Tourisme", "Tours"], ["Autre demande", "Something else"]];
const eventTypes = [["Mariage", "Wedding"], ["Anniversaire", "Birthday"], ["Séminaire", "Seminar"], ["Conférence", "Conference"], ["Formation", "Training day"], ["Réunion", "Meeting"], ["Réception", "Reception"], ["Autre", "Other"]];

const T = {
  fr: {
    thanks: "Message bien reçu.",
    eventOk: "Nous préparons une proposition et vous rappelons sous 24 heures ouvrées.",
    contactOk: "L’équipe vous répond par e-mail ou par téléphone, en général dans la journée.",
    type: "Type d’événement",
    date: "Date souhaitée",
    guests: "Nombre d’invités",
    phone: "Téléphone",
    phoneHint: "Avec l’indicatif, par exemple +229",
    subject: "Sujet",
    name: "Nom et prénom",
    email: "E-mail",
    project: "Votre projet",
    message: "Message",
    placeholder: "Configuration, restauration, horaires…",
    sending: "Envoi en cours…",
    quote: "Demander un devis",
    send: "Envoyer le message",
  },
  en: {
    thanks: "Message received.",
    eventOk: "We are preparing a proposal and will call you back within one working day.",
    contactOk: "The team will reply by email or phone, usually the same day.",
    type: "Type of event",
    date: "Preferred date",
    guests: "Number of guests",
    phone: "Phone",
    phoneHint: "With the country code, for example +229",
    subject: "Subject",
    name: "Full name",
    email: "Email",
    project: "Your project",
    message: "Message",
    placeholder: "Layout, catering, timings…",
    sending: "Sending…",
    quote: "Request a quote",
    send: "Send the message",
  },
};

export default function MessageForm({ kind, defaultSubject, defaultEvent }: { kind: "contact" | "event"; defaultSubject?: string; defaultEvent?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(sendMessage, {});
  const v = state.values || {};
  const e = state.fields || {};
  const lang = langOf(usePathname());
  const t = T[lang];
  const opt = (list: string[][]) => list.map(([fr, en]) => ({ value: fr, label: lang === "en" ? en : fr }));

  if (state.ok)
    return (
      <div className={s.success} role="status">
        <h3 className="h2">{t.thanks}</h3>
        <p className="lede muted">
          {kind === "event" ? t.eventOk : t.contactOk}
        </p>
      </div>
    );

  return (
    <form action={action} className={s.formCard} noValidate>
      <input type="hidden" name="kind" value={kind} />
      <Honeypot />
      {state.error && <p className={s.formError} role="alert">{state.error}</p>}
      {kind === "event" ? (
        <div className="grid-2">
          <Field as="select" name="event_type" label={t.type} required defaultValue={v.event_type || defaultEvent || "Mariage"} options={opt(eventTypes)} />
          <Field name="event_date" label={t.date} type="date" defaultValue={v.event_date} error={e.event_date} />
          <Field name="guests" label={t.guests} type="number" inputMode="numeric" min="1" defaultValue={v.guests} error={e.guests} />
          <Field name="phone" label={t.phone} type="tel" autoComplete="tel" required defaultValue={v.phone} error={e.phone} hint={t.phoneHint} />
        </div>
      ) : (
        <Field as="select" name="subject" label={t.subject} required defaultValue={v.subject || defaultSubject || "Réservation"} options={opt(subjects)} />
      )}
      <div className="grid-2">
        <Field name="name" label={t.name} autoComplete="name" required defaultValue={v.name} error={e.name} />
        <Field name="email" label={t.email} type="email" autoComplete="email" inputMode="email" required defaultValue={v.email} error={e.email} />
      </div>
      {kind === "contact" && <Field name="phone" label={t.phone} type="tel" autoComplete="tel" defaultValue={v.phone} error={e.phone} />}
      <Field
        as="textarea"
        name="message"
        label={kind === "event" ? t.project : t.message}
        required
        defaultValue={v.message}
        error={e.message}
        placeholder={kind === "event" ? t.placeholder : undefined}
      />
      <Turnstile reset={state} />
      <button className="btn" type="submit" disabled={pending} style={{ justifySelf: "start", minWidth: 240 }}>
        {pending ? t.sending : kind === "event" ? t.quote : t.send}
      </button>
    </form>
  );
}
