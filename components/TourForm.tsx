"use client";

import Turnstile from "./Turnstile";
import { useActionState, useMemo, useState } from "react";
import { bookTour, type FormState } from "@/app/actions";
import { fcfa, hotel } from "@/lib/hotel";
import { tourQuote } from "@/lib/pricing";
import { usePathname } from "next/navigation";
import { langOf } from "@/lib/i18n";
import Field, { Honeypot } from "./Field";
import s from "@/app/(site)/pages.module.css";
import t from "./TourForm.module.css";

type Stop = { id: number; region: string; price: number };

const TR = {
  fr: {
    done: "C’est noté, en route.",
    saved: "Votre demande",
    saved2: "est enregistrée. Total indicatif :",
    next: "L’équipe vous rappelle pour fixer l’heure de départ et confirmer le tarif.",
    steps: "Vos étapes",
    date: "Date du circuit",
    people: "Nombre de personnes",
    lang: "Langue de la visite",
    pickup: "Départ",
    fromHotel: "De l’Hôtel Mavilla",
    other: "Autre lieu à Cotonou",
    name: "Nom et prénom",
    phone: "Téléphone ou WhatsApp",
    email: "E-mail",
    notes: "Précisions",
    notesPh: "Âge des enfants, lieu de prise en charge, besoins particuliers…",
    totalFor: (n: number) => `Total indicatif pour ${n} personne${n > 1 ? "s" : ""}`,
    pack: (n: number, d: string) => `Package de ${n} étapes : −${hotel.packageDiscount} %, soit ${d} de moins`,
    sending: "Envoi en cours…",
    book: "Réserver ce circuit",
    hint: "Aucun paiement en ligne. Le tarif est confirmé par l’hôtel avant le départ.",
  },
  en: {
    done: "Got it, you’re on your way.",
    saved: "Your request",
    saved2: "has been saved. Indicative total:",
    next: "The team will call you back to set the departure time and confirm the price.",
    steps: "Your stops",
    date: "Tour date",
    people: "Number of people",
    lang: "Tour language",
    pickup: "Departure",
    fromHotel: "From Hôtel Mavilla",
    other: "Somewhere else in Cotonou",
    name: "Full name",
    phone: "Phone or WhatsApp",
    email: "Email",
    notes: "Details",
    notesPh: "Children’s ages, pick-up point, special needs…",
    totalFor: (n: number) => `Indicative total for ${n} ${n > 1 ? "people" : "person"}`,
    pack: (n: number, d: string) => `${n}-stop package: ${hotel.packageDiscount}% off, you save ${d}`,
    sending: "Sending…",
    book: "Book this tour",
    hint: "No online payment. The hotel confirms the price before departure.",
  },
};

export default function TourForm({ tours, minDate }: { tours: Stop[]; minDate: string }) {
  const lang = langOf(usePathname());
  const L = TR[lang];
  const [state, action, pending] = useActionState<FormState, FormData>(bookTour, {});
  const [picked, setPicked] = useState<number[]>(tours.length ? [tours[0].id] : []);
  const [people, setPeople] = useState(2);
  const v = state.values || {};
  const e = state.fields || {};
  const q = useMemo(() => tourQuote(tours.filter((x) => picked.includes(x.id)).map((x) => x.price), Math.max(1, people)), [picked, people, tours]);

  if (state.ok && v.ref)
    return (
      <div className={s.success} role="status">
        <h3 className="h2">{L.done}</h3>
        <p className="lede">
          {L.saved} <strong className="num">{v.ref}</strong> {L.saved2} <span className="num">{fcfa(Number(v.total))}</span>.
        </p>
        <p className="muted">{L.next}</p>
      </div>
    );

  return (
    <form action={action} className={s.formCard} noValidate>
      <Honeypot />
      {state.error && <p className={s.formError} role="alert">{state.error}</p>}
      <fieldset className={t.steps}>
        <legend className="label">{L.steps}</legend>
        {tours.map((x) => {
          const on = picked.includes(x.id);
          return (
            <label key={x.id} className={t.step} data-on={on}>
              <input
                type="checkbox"
                name="tours"
                value={x.id}
                checked={on}
                onChange={() => setPicked((p) => (on ? p.filter((i) => i !== x.id) : [...p, x.id]))}
              />
              <span className={t.stepName}>{x.region}</span>
              <span className="num muted">{fcfa(x.price)}</span>
            </label>
          );
        })}
        {e.tours && <p className="error">{e.tours}</p>}
      </fieldset>
      <div className="grid-2">
        <Field name="date" label={L.date} type="date" min={minDate} required defaultValue={v.date} error={e.date} />
        <div className="field">
          <label htmlFor="f-people">{L.people}</label>
          <input
            id="f-people"
            className="input"
            name="people"
            type="number"
            inputMode="numeric"
            min={1}
            max={60}
            value={people}
            onChange={(ev) => setPeople(Number(ev.target.value))}
            aria-invalid={e.people ? true : undefined}
          />
          {e.people && <p className="error">{e.people}</p>}
        </div>
        <Field as="select" name="language" label={L.lang} required defaultValue={v.language || lang} options={[{ value: "fr", label: "Français" }, { value: "en", label: "English" }]} />
        <Field as="select" name="pickup" label={L.pickup} required defaultValue={v.pickup || "hotel"} options={[{ value: "hotel", label: L.fromHotel }, { value: "autre", label: L.other }]} />
        <Field name="name" label={L.name} autoComplete="name" required defaultValue={v.name} error={e.name} />
        <Field name="phone" label={L.phone} type="tel" autoComplete="tel" required defaultValue={v.phone} error={e.phone} />
      </div>
      <Field name="email" label={L.email} type="email" autoComplete="email" required defaultValue={v.email} error={e.email} />
      <Field as="textarea" name="notes" label={L.notes} defaultValue={v.notes} placeholder={L.notesPh} />

      <div className={t.total} aria-live="polite">
        <div>
          <p className="muted">{L.totalFor(Math.max(1, people))}</p>
          {q.discount > 0 && (
            <p className={t.saving}>{L.pack(picked.length, fcfa(q.discount))}</p>
          )}
        </div>
        <p className={`num ${t.amount}`}>{fcfa(q.total)}</p>
      </div>
      <Turnstile reset={state} />
      <button className="btn" type="submit" disabled={pending || picked.length === 0} style={{ justifySelf: "start", minWidth: 260 }}>
        {pending ? L.sending : L.book}
      </button>
      <p className="hint">{L.hint}</p>
    </form>
  );
}
