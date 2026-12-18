"use client";

import Turnstile from "./Turnstile";
import { useActionState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { langOf } from "@/lib/i18n";
import { fcfa, venues } from "@/lib/hotel";
import { sendMessage, type FormState } from "@/app/actions";
import Field, { Honeypot } from "./Field";
import s from "@/app/(site)/pages.module.css";

const eventTypes = [["Mariage", "Wedding"], ["Anniversaire", "Birthday"], ["Séminaire", "Seminar"], ["Conférence", "Conference"], ["Formation", "Training day"], ["Réunion", "Meeting"], ["Réception", "Reception"], ["Autre", "Other"]];
const UNSURE = "À conseiller";

const T = {
  fr: {
    thanks: "Demande bien reçue.",
    ok: "Nous préparons une proposition et vous rappelons sous 24 heures.",
    what: "Votre événement",
    where: "La salle",
    whereHint: "Tarifs indicatifs, confirmés sur devis.",
    unsure: "Je ne sais pas encore",
    unsureText: "Nous vous conseillons selon le nombre d’invités",
    who: "Vos coordonnées",
    type: "Type d’événement",
    date: "Date souhaitée",
    guests: "Nombre d’invités",
    guestsPh: "Par exemple 120",
    name: "Nom et prénom",
    namePh: "Prénom Nom",
    email: "E-mail",
    phone: "Téléphone",
    phonePh: "+229 01 00 00 00 00",
    phoneHint: "Nous vous rappelons pour affiner le devis",
    project: "Votre projet",
    projectPh: "Horaires, configuration (banquet, théâtre, réunion), restauration, décoration, budget…",
    sending: "Envoi en cours…",
    send: "Demander un devis",
    free: "Réponse sous 24 heures",
  },
  en: {
    thanks: "Request received.",
    ok: "We are preparing a proposal and will call you back within 24 hours.",
    what: "Your event",
    where: "The venue",
    whereHint: "Indicative prices, confirmed in a quote.",
    unsure: "Not sure yet",
    unsureText: "We will advise you based on the number of guests",
    who: "Your details",
    type: "Type of event",
    date: "Preferred date",
    guests: "Number of guests",
    guestsPh: "For example 120",
    name: "Full name",
    namePh: "First and last name",
    email: "Email",
    phone: "Phone",
    phonePh: "+229 01 00 00 00 00",
    phoneHint: "We call you back to fine-tune the quote",
    project: "Your project",
    projectPh: "Timings, layout (banquet, theatre, meeting), catering, decoration, budget…",
    sending: "Sending…",
    send: "Request a quote",
    free: "Reply within 24 hours",
  },
};

export default function EventForm({ defaultEvent }: { defaultEvent?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(sendMessage, {});
  const v = state.values || {};
  const e = state.fields || {};
  const lang = langOf(usePathname());
  const t = T[lang];
  const form = useRef<HTMLFormElement>(null);
  const plain = (x?: string) => x?.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const preset = eventTypes.find(([fr, en]) => [fr, en].some((x) => plain(x) === plain(defaultEvent)))?.[0];
  const type = v.event_type || preset || "Mariage";
  const venue = v.venue || UNSURE;

  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  if (state.ok)
    return (
      <div className={s.success} role="status">
        <h3 className="h2">{t.thanks}</h3>
        <p className="lede muted">{t.ok}</p>
      </div>
    );

  return (
    <form ref={form} action={action} className={s.eventForm} noValidate>
      <input type="hidden" name="kind" value="event" />
      <Honeypot />
      {state.error && <p className={s.formError} role="alert">{state.error}</p>}

      <fieldset className={s.step} style={{ "--i": 0 } as React.CSSProperties}>
        <legend><span className={s.stepNum} aria-hidden="true">1</span>{t.what}</legend>
        <div className={s.chips} role="radiogroup" aria-label={t.type} key={`t-${type}`}>
          {eventTypes.map(([fr, en]) => (
            <label key={fr} className={s.chip}>
              <input type="radio" name="event_type" value={fr} defaultChecked={type === fr} />
              <span>{lang === "en" ? en : fr}</span>
            </label>
          ))}
        </div>
        <div className="grid-2">
          <Field name="event_date" label={t.date} type="date" defaultValue={v.event_date} error={e.event_date} />
          <Field name="guests" label={t.guests} type="number" inputMode="numeric" min="1" placeholder={t.guestsPh} defaultValue={v.guests} error={e.guests} />
        </div>
      </fieldset>

      <fieldset className={s.step} style={{ "--i": 1 } as React.CSSProperties}>
        <legend><span className={s.stepNum} aria-hidden="true">2</span>{t.where}</legend>
        <div className={s.venuePick} key={`v-${venue}`}>
          {venues.map((x) => (
            <label key={x.name} className={s.venueCard}>
              <input type="radio" name="venue" value={x.name} defaultChecked={venue === x.name} />
              <strong>{x.name}</strong>
              <span className="num">{fcfa(x.price)}</span>
            </label>
          ))}
          <label className={`${s.venueCard} ${s.venueUnsure}`}>
            <input type="radio" name="venue" value={UNSURE} defaultChecked={venue === UNSURE} />
            <strong>{t.unsure}</strong>
            <span>{t.unsureText}</span>
          </label>
        </div>
        <p className="hint">{t.whereHint}</p>
      </fieldset>

      <fieldset className={s.step} style={{ "--i": 2 } as React.CSSProperties}>
        <legend><span className={s.stepNum} aria-hidden="true">3</span>{t.who}</legend>
        <div className="grid-2">
          <Field name="name" label={t.name} autoComplete="name" required placeholder={t.namePh} defaultValue={v.name} error={e.name} />
          <Field name="phone" label={t.phone} type="tel" autoComplete="tel" required placeholder={t.phonePh} defaultValue={v.phone} error={e.phone} hint={t.phoneHint} />
        </div>
        <Field name="email" label={t.email} type="email" autoComplete="email" inputMode="email" required defaultValue={v.email} error={e.email} />
        <Field as="textarea" name="message" label={t.project} required placeholder={t.projectPh} defaultValue={v.message} error={e.message} />
      </fieldset>

      <Turnstile reset={state} />
      <div className={s.eventSubmit}>
        <button className="btn" type="submit" disabled={pending}>
          {pending ? t.sending : t.send} <span className="arrow" aria-hidden="true">→</span>
        </button>
        <span className="muted">{t.free}</span>
      </div>
    </form>
  );
}
