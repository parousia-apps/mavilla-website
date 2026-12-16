"use client";

import Turnstile from "./Turnstile";
import { useActionState } from "react";
import { sendMessage, type FormState } from "@/app/actions";
import Field, { Honeypot } from "./Field";
import s from "@/app/(site)/pages.module.css";

const subjects = ["Réservation", "Restaurant", "Salles et événements", "Tourisme", "Autre demande"];
const eventTypes = ["Mariage", "Anniversaire", "Séminaire", "Conférence", "Formation", "Réunion", "Réception", "Autre"];

export default function MessageForm({ kind, defaultSubject, defaultEvent }: { kind: "contact" | "event"; defaultSubject?: string; defaultEvent?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(sendMessage, {});
  const v = state.values || {};
  const e = state.fields || {};

  if (state.ok)
    return (
      <div className={s.success} role="status">
        <h3 className="h2">Message bien reçu.</h3>
        <p className="lede muted">
          {kind === "event"
            ? "Nous préparons une proposition et vous rappelons sous 24 heures ouvrées."
            : "L’équipe vous répond par e-mail ou par téléphone, en général dans la journée."}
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
          <Field as="select" name="event_type" label="Type d’événement" required defaultValue={v.event_type || defaultEvent || "Mariage"} options={eventTypes.map((t) => ({ value: t, label: t }))} />
          <Field name="event_date" label="Date souhaitée" type="date" defaultValue={v.event_date} error={e.event_date} />
          <Field name="guests" label="Nombre d’invités" type="number" inputMode="numeric" min="1" defaultValue={v.guests} error={e.guests} />
          <Field name="phone" label="Téléphone" type="tel" autoComplete="tel" required defaultValue={v.phone} error={e.phone} hint="Avec l’indicatif, par exemple +229" />
        </div>
      ) : (
        <Field as="select" name="subject" label="Sujet" required defaultValue={v.subject || defaultSubject || "Réservation"} options={subjects.map((t) => ({ value: t, label: t }))} />
      )}
      <div className="grid-2">
        <Field name="name" label="Nom et prénom" autoComplete="name" required defaultValue={v.name} error={e.name} />
        <Field name="email" label="E-mail" type="email" autoComplete="email" inputMode="email" required defaultValue={v.email} error={e.email} />
      </div>
      {kind === "contact" && <Field name="phone" label="Téléphone" type="tel" autoComplete="tel" defaultValue={v.phone} error={e.phone} />}
      <Field
        as="textarea"
        name="message"
        label={kind === "event" ? "Votre projet" : "Message"}
        required
        defaultValue={v.message}
        error={e.message}
        placeholder={kind === "event" ? "Configuration, restauration, horaires…" : undefined}
      />
      <Turnstile reset={state} />
      <button className="btn" type="submit" disabled={pending} style={{ justifySelf: "start", minWidth: 240 }}>
        {pending ? "Envoi en cours…" : kind === "event" ? "Demander un devis" : "Envoyer le message"}
      </button>
    </form>
  );
}
