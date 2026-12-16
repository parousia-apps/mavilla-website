"use client";

import Turnstile from "./Turnstile";
import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { bookRoom, type FormState } from "@/app/actions";
import { fcfa, hotel } from "@/lib/hotel";
import { addDays, frDate, nightsBetween, roomQuote } from "@/lib/pricing";
import Field, { Honeypot } from "./Field";
import s from "@/app/(site)/reserver/reserver.module.css";

type R = { id: number; slug: string; name: string; tagline: string; price: number; capacity: number; image: string; left: number };
type Props = { checkIn: string; checkOut: string; guests: number; preselect?: string; today: string; rooms: R[] };

export default function BookingFlow({ checkIn, checkOut, guests, preselect, today, rooms }: Props) {
  const router = useRouter();
  const nights = nightsBetween(checkIn, checkOut);
  const initial = rooms.find((r) => r.slug === preselect && r.left > 0)?.id ?? null;
  const [roomId, setRoomId] = useState<number | null>(initial);
  const [state, action, pending] = useActionState<FormState, FormData>(bookRoom, {});
  const formRef = useRef<HTMLDivElement>(null);
  const room = rooms.find((r) => r.id === roomId);
  const q = room ? roomQuote(room.price, nights) : null;
  const v = state.values || {};
  const e = state.fields || {};

  useEffect(() => {
    if (initial) formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [initial]);

  const changeDates = (fd: FormData) => {
    const p = new URLSearchParams({ arrivee: String(fd.get("arrivee")), depart: String(fd.get("depart")), voyageurs: String(fd.get("voyageurs")) });
    if (room) p.set("chambre", room.slug);
    router.replace(`/reserver?${p}`, { scroll: false });
  };

  return (
    <div className={s.flow}>
      <ol className={s.steps} aria-label="Étapes">
        <li data-on="true">Dates</li>
        <li data-on={!!room}>Chambre</li>
        <li data-on={!!room}>Coordonnées</li>
      </ol>

      <form action={changeDates} className={s.dates}>
        <div className="field">
          <label htmlFor="d-in">Arrivée</label>
          <input id="d-in" className="input" type="date" name="arrivee" min={today} defaultValue={checkIn} required />
        </div>
        <div className="field">
          <label htmlFor="d-out">Départ</label>
          <input id="d-out" className="input" type="date" name="depart" min={addDays(today, 1)} defaultValue={checkOut} required />
        </div>
        <div className="field">
          <label htmlFor="d-g">Voyageurs</label>
          <select id="d-g" className="select" name="voyageurs" defaultValue={String(guests)}>
            <option value="1">1 personne</option>
            <option value="2">2 personnes</option>
            <option value="3">3 personnes</option>
          </select>
        </div>
        <button className="btn btn-ghost" type="submit">Mettre à jour</button>
      </form>

      <p className={s.summary}>
        Du <strong>{frDate(checkIn)}</strong> au <strong>{frDate(checkOut)}</strong>, {nights} nuit{nights > 1 ? "s" : ""}, {guests} personne{guests > 1 ? "s" : ""}.
        {nights >= hotel.longStayNights && <span className={s.saving}> La remise long séjour de {hotel.longStayDiscount} % s’applique.</span>}
      </p>

      <div className={s.rooms} role="radiogroup" aria-label="Choisissez votre chambre">
        {rooms.map((r) => {
          const full = r.left < 1 || guests > r.capacity;
          const t = roomQuote(r.price, nights);
          return (
            <button
              type="button"
              key={r.id}
              role="radio"
              aria-checked={roomId === r.id}
              disabled={full}
              className={s.room}
              onClick={() => {
                setRoomId(r.id);
                setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
              }}
            >
              <span className={s.roomImg}>
                <Image src={r.image} alt="" fill sizes="(min-width: 900px) 22vw, 90vw" />
              </span>
              <span className={s.roomName}>{r.name}</span>
              <span className="muted">{r.tagline}</span>
              <span className={s.roomPrice}>
                <span className="num">{fcfa(t.total)}</span>
                <span className="muted num"> pour {nights} nuit{nights > 1 ? "s" : ""}</span>
              </span>
              <span className={s.left} data-full={full}>
                {full ? (r.left < 1 ? "Complet à ces dates" : `${r.capacity} personnes max.`) : r.left <= 2 ? `Plus que ${r.left} chambre${r.left > 1 ? "s" : ""}` : "Disponible"}
              </span>
            </button>
          );
        })}
      </div>

      <div ref={formRef} className={s.formWrap} hidden={!room}>
        {room && q && (
          <form action={action} className={s.form} noValidate>
            <Honeypot />
            <input type="hidden" name="room" value={room.id} />
            <input type="hidden" name="check_in" value={checkIn} />
            <input type="hidden" name="check_out" value={checkOut} />
            <input type="hidden" name="guests" value={guests} />
            <div className={s.formMain}>
              <h2 className="h2">Vos coordonnées</h2>
              {state.error && <p className={s.formError} role="alert">{state.error}</p>}
              <div className="grid-2">
                <Field name="name" label="Nom et prénom" autoComplete="name" required defaultValue={v.name} error={e.name} />
                <Field name="email" label="E-mail" type="email" inputMode="email" autoComplete="email" required defaultValue={v.email} error={e.email} />
                <Field name="phone" label="Téléphone ou WhatsApp" type="tel" autoComplete="tel" required defaultValue={v.phone} error={e.phone} hint="Avec l’indicatif, par exemple +229" />
                <Field name="country" label="Pays de résidence" autoComplete="country-name" defaultValue={v.country} />
                <Field name="arrival_time" label="Heure d’arrivée prévue" type="time" defaultValue={v.arrival_time} hint={`Les chambres sont prêtes dès ${hotel.checkIn}`} />
              </div>
              <label className="check">
                <input type="checkbox" name="airport_pickup" defaultChecked={v.airport_pickup === "on"} />
                <span>Je souhaite une navette depuis l’aéroport de Cotonou (tarif communiqué par l’hôtel)</span>
              </label>
              <Field as="textarea" name="notes" label="Une demande particulière ?" defaultValue={v.notes} />
            </div>

            <aside className={s.recap} aria-label="Récapitulatif">
              <div className={s.recapImg}>
                <Image src={room.image} alt={`Chambre ${room.name}`} fill sizes="320px" />
              </div>
              <h3 className="h3">{room.name}</h3>
              <dl>
                <dt>Arrivée</dt><dd>{frDate(checkIn)}</dd>
                <dt>Départ</dt><dd>{frDate(checkOut)}</dd>
                <dt>Voyageurs</dt><dd>{guests}</dd>
                <dt className="num">{fcfa(room.price)} × {nights}</dt><dd className="num">{fcfa(q.subtotal)}</dd>
                {q.discount > 0 && (<><dt>Remise long séjour</dt><dd className="num">−{fcfa(q.discount)}</dd></>)}
                <dt>Petit-déjeuner</dt><dd>Inclus</dd>
              </dl>
              <p className={s.recapTotal}>
                <span>Total</span>
                <span className="num">{fcfa(q.total)}</span>
              </p>
              <Turnstile reset={state} />
              <button className="btn" type="submit" disabled={pending} style={{ width: "100%" }}>
                {pending ? "Envoi en cours…" : "Envoyer ma réservation"}
              </button>
              <p className="hint">Aucun paiement en ligne. Vous réglez sur place, à l’arrivée.</p>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
