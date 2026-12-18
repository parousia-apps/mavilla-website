"use client";

import Turnstile from "./Turnstile";
import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { href, langOf } from "@/lib/i18n";
import { bookRoom, type FormState } from "@/app/actions";
import { fcfa, hotel } from "@/lib/hotel";
import { addDays, longDate, nightsBetween, roomQuote } from "@/lib/pricing";
import Field, { Honeypot } from "./Field";
import s from "@/app/(site)/reserver/reserver.module.css";

type R = { id: number; slug: string; name: string; tagline: string; price: number; capacity: number; image: string; left: number };
type Props = { checkIn: string; checkOut: string; guests: number; preselect?: string; today: string; rooms: R[] };

const TR = {
  fr: {
    steps: "Étapes", s1: "Dates", s2: "Chambre", s3: "Coordonnées",
    in: "Arrivée", out: "Départ", guests: "Voyageurs", p: (n: number) => `${n} personne${n > 1 ? "s" : ""}`, update: "Mettre à jour",
    summary: (a: string, b: string, n: number, g: number) => <>Du <strong>{a}</strong> au <strong>{b}</strong>, {n} nuit{n > 1 ? "s" : ""}, {g} personne{g > 1 ? "s" : ""}.</>,
    long: ` La remise long séjour de ${hotel.longStayDiscount} % s’applique.`,
    choose: "Choisissez votre chambre",
    forNights: (n: number) => ` pour ${n} nuit${n > 1 ? "s" : ""}`,
    full: "Complet à ces dates", max: (c: number) => `${c} personnes max.`, few: (l: number) => `Plus que ${l} chambre${l > 1 ? "s" : ""}`, free: "Disponible",
    details: "Vos coordonnées", name: "Nom et prénom", email: "E-mail", phone: "Téléphone ou WhatsApp", phoneHint: "Avec l’indicatif, par exemple +229",
    country: "Pays de résidence", time: "Heure d’arrivée prévue", timeHint: `Les chambres sont prêtes dès ${hotel.checkIn}`,
    shuttle: "Je souhaite la navette gratuite depuis l’aéroport de Cotonou", notes: "Une demande particulière ?",
    recap: "Récapitulatif", alt: (n: string) => `Chambre ${n}`, discount: "Remise long séjour", breakfast: "Petit-déjeuner", included: "Inclus",
    sending: "Envoi en cours…", send: "Envoyer ma réservation", hint: "Aucun paiement en ligne. Vous réglez sur place, à l’arrivée.",
  },
  en: {
    steps: "Steps", s1: "Dates", s2: "Room", s3: "Your details",
    in: "Check-in", out: "Check-out", guests: "Guests", p: (n: number) => `${n} guest${n > 1 ? "s" : ""}`, update: "Update",
    summary: (a: string, b: string, n: number, g: number) => <>From <strong>{a}</strong> to <strong>{b}</strong>, {n} night{n > 1 ? "s" : ""}, {g} guest{g > 1 ? "s" : ""}.</>,
    long: ` The ${hotel.longStayDiscount}% long-stay discount applies.`,
    choose: "Choose your room",
    forNights: (n: number) => ` for ${n} night${n > 1 ? "s" : ""}`,
    full: "Fully booked on these dates", max: (c: number) => `${c} guests max.`, few: (l: number) => `Only ${l} room${l > 1 ? "s" : ""} left`, free: "Available",
    details: "Your details", name: "Full name", email: "Email", phone: "Phone or WhatsApp", phoneHint: "With the country code, for example +229",
    country: "Country of residence", time: "Expected arrival time", timeHint: `Rooms are ready from ${hotel.checkIn.replace(" h", ":00")}`,
    shuttle: "I would like the free shuttle from Cotonou airport", notes: "Any special request?",
    recap: "Summary", alt: (n: string) => `${n} room`, discount: "Long-stay discount", breakfast: "Breakfast", included: "Included",
    sending: "Sending…", send: "Send my booking", hint: "No online payment. You pay at the hotel on arrival.",
  },
};

export default function BookingFlow({ checkIn, checkOut, guests, preselect, today, rooms }: Props) {
  const router = useRouter();
  const lang = langOf(usePathname());
  const L = TR[lang];
  const day = (iso: string) => longDate(iso, lang);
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
    router.replace(href(lang, `/reserver?${p}`), { scroll: false });
  };

  return (
    <div className={s.flow}>
      <ol className={s.steps} aria-label={L.steps}>
        <li data-on="true">{L.s1}</li>
        <li data-on={!!room}>{L.s2}</li>
        <li data-on={!!room}>{L.s3}</li>
      </ol>

      <form action={changeDates} className={s.dates}>
        <div className="field">
          <label htmlFor="d-in">{L.in}</label>
          <input id="d-in" className="input" type="date" name="arrivee" min={today} defaultValue={checkIn} required />
        </div>
        <div className="field">
          <label htmlFor="d-out">{L.out}</label>
          <input id="d-out" className="input" type="date" name="depart" min={addDays(today, 1)} defaultValue={checkOut} required />
        </div>
        <div className="field">
          <label htmlFor="d-g">{L.guests}</label>
          <select id="d-g" className="select" name="voyageurs" defaultValue={String(guests)}>
            {[1, 2, 3].map((n) => <option key={n} value={n}>{L.p(n)}</option>)}
          </select>
        </div>
        <button className="btn btn-ghost" type="submit">{L.update}</button>
      </form>

      <p className={s.summary}>
        {L.summary(day(checkIn), day(checkOut), nights, guests)}
        {nights >= hotel.longStayNights && <span className={s.saving}>{L.long}</span>}
      </p>

      <div className={s.rooms} role="radiogroup" aria-label={L.choose}>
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
                const u = new URL(window.location.href);
                u.searchParams.set("chambre", r.slug);
                window.history.replaceState(null, "", u);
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
                <span className="muted num">{L.forNights(nights)}</span>
              </span>
              <span className={s.left} data-full={full}>
                {full ? (r.left < 1 ? L.full : L.max(r.capacity)) : r.left <= 2 ? L.few(r.left) : L.free}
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
              <h2 className="h2">{L.details}</h2>
              {state.error && <p className={s.formError} role="alert">{state.error}</p>}
              <div className="grid-2">
                <Field name="name" label={L.name} autoComplete="name" required defaultValue={v.name} error={e.name} />
                <Field name="email" label={L.email} type="email" inputMode="email" autoComplete="email" required defaultValue={v.email} error={e.email} />
                <Field name="phone" label={L.phone} type="tel" autoComplete="tel" required defaultValue={v.phone} error={e.phone} hint={L.phoneHint} />
                <Field name="country" label={L.country} autoComplete="country-name" defaultValue={v.country} />
                <Field name="arrival_time" label={L.time} type="time" defaultValue={v.arrival_time} hint={L.timeHint} />
              </div>
              <label className="check">
                <input type="checkbox" name="airport_pickup" defaultChecked={v.airport_pickup === "on"} />
                <span>{L.shuttle}</span>
              </label>
              <Field as="textarea" name="notes" label={L.notes} defaultValue={v.notes} />
            </div>

            <aside className={s.recap} aria-label={L.recap}>
              <div className={s.recapImg}>
                <Image src={room.image} alt={L.alt(room.name)} fill sizes="320px" />
              </div>
              <h3 className="h3">{room.name}</h3>
              <dl>
                <dt>{L.in}</dt><dd>{day(checkIn)}</dd>
                <dt>{L.out}</dt><dd>{day(checkOut)}</dd>
                <dt>{L.guests}</dt><dd>{guests}</dd>
                <dt className="num">{fcfa(room.price)} × {nights}</dt><dd className="num">{fcfa(q.subtotal)}</dd>
                {q.discount > 0 && (<><dt>{L.discount}</dt><dd className="num">−{fcfa(q.discount)}</dd></>)}
                <dt>{L.breakfast}</dt><dd>{L.included}</dd>
              </dl>
              <p className={s.recapTotal}>
                <span>Total</span>
                <span className="num">{fcfa(q.total)}</span>
              </p>
              <Turnstile reset={state} />
              <button className="btn" type="submit" disabled={pending} style={{ width: "100%" }}>
                {pending ? L.sending : L.send}
              </button>
              <p className="hint">{L.hint}</p>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
