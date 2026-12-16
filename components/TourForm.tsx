"use client";

import Turnstile from "./Turnstile";
import { useActionState, useMemo, useState } from "react";
import { bookTour, type FormState } from "@/app/actions";
import { fcfa, hotel } from "@/lib/hotel";
import { tourQuote } from "@/lib/pricing";
import Field, { Honeypot } from "./Field";
import s from "@/app/(site)/pages.module.css";
import t from "./TourForm.module.css";

type T = { id: number; region: string; price: number };

export default function TourForm({ tours, minDate }: { tours: T[]; minDate: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(bookTour, {});
  const [picked, setPicked] = useState<number[]>(tours.length ? [tours[0].id] : []);
  const [people, setPeople] = useState(2);
  const v = state.values || {};
  const e = state.fields || {};
  const q = useMemo(() => tourQuote(tours.filter((x) => picked.includes(x.id)).map((x) => x.price), Math.max(1, people)), [picked, people, tours]);

  if (state.ok && v.ref)
    return (
      <div className={s.success} role="status">
        <h3 className="h2">C’est noté, en route.</h3>
        <p className="lede">
          Votre demande <strong className="num">{v.ref}</strong> est enregistrée. Total indicatif : <span className="num">{fcfa(Number(v.total))}</span>.
        </p>
        <p className="muted">L’équipe vous rappelle pour fixer l’heure de départ et confirmer le tarif.</p>
      </div>
    );

  return (
    <form action={action} className={s.formCard} noValidate>
      <Honeypot />
      {state.error && <p className={s.formError} role="alert">{state.error}</p>}
      <fieldset className={t.steps}>
        <legend className="label">Vos étapes</legend>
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
        <Field name="date" label="Date du circuit" type="date" min={minDate} required defaultValue={v.date} error={e.date} />
        <div className="field">
          <label htmlFor="f-people">Nombre de personnes</label>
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
        <Field as="select" name="language" label="Langue de la visite" required defaultValue={v.language || "fr"} options={[{ value: "fr", label: "Français" }, { value: "en", label: "English" }]} />
        <Field as="select" name="pickup" label="Départ" required defaultValue={v.pickup || "hotel"} options={[{ value: "hotel", label: "De l’Hôtel Mavilla" }, { value: "autre", label: "Autre lieu à Cotonou" }]} />
        <Field name="name" label="Nom et prénom" autoComplete="name" required defaultValue={v.name} error={e.name} />
        <Field name="phone" label="Téléphone ou WhatsApp" type="tel" autoComplete="tel" required defaultValue={v.phone} error={e.phone} />
      </div>
      <Field name="email" label="E-mail" type="email" autoComplete="email" required defaultValue={v.email} error={e.email} />
      <Field as="textarea" name="notes" label="Précisions" defaultValue={v.notes} placeholder="Âge des enfants, lieu de prise en charge, besoins particuliers…" />

      <div className={t.total} aria-live="polite">
        <div>
          <p className="muted">Total indicatif pour {Math.max(1, people)} personne{people > 1 ? "s" : ""}</p>
          {q.discount > 0 && (
            <p className={t.saving}>Package de {picked.length} étapes : −{hotel.packageDiscount} %, soit {fcfa(q.discount)} de moins</p>
          )}
        </div>
        <p className={`num ${t.amount}`}>{fcfa(q.total)}</p>
      </div>
      <Turnstile reset={state} />
      <button className="btn" type="submit" disabled={pending || picked.length === 0} style={{ justifySelf: "start", minWidth: 260 }}>
        {pending ? "Envoi en cours…" : "Réserver ce circuit"}
      </button>
      <p className="hint">Aucun paiement en ligne. Le tarif est confirmé par l’hôtel avant le départ.</p>
    </form>
  );
}
