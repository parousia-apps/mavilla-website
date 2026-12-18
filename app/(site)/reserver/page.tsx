import type { Metadata } from "next";
import BookingFlow from "@/components/BookingFlow";
import { availability } from "@/lib/data";
import { hotel } from "@/lib/hotel";
import { getLang } from "@/lib/lang";
import { alternates } from "@/lib/seo";
import { addDays, isISODate, nightsBetween, todayISO } from "@/lib/pricing";
import s from "./reserver.module.css";

export const dynamic = "force-dynamic";

const T = {
  fr: {
    title: "Réserver une chambre",
    description: "Réservez votre chambre à l’Hôtel Mavilla, Cotonou. Petit-déjeuner inclus, paiement à l’hôtel.",
    h1: <>Réserver <em>votre chambre</em></>,
    lede: `Petit-déjeuner inclus, remise de ${hotel.longStayDiscount} % dès ${hotel.longStayNights} nuits, règlement à l’hôtel. Votre demande est confirmée par la réception.`,
  },
  en: {
    title: "Book a room",
    description: "Book your room at Hôtel Mavilla, Cotonou. Breakfast included, pay at the hotel.",
    h1: <>Book <em>your room</em></>,
    lede: `Breakfast included, ${hotel.longStayDiscount}% off from ${hotel.longStayNights} nights, payment at the hotel. The front desk confirms your request.`,
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = T[lang];
  return { title: lang === "en" ? "Book a hotel room in Cotonou" : "Réserver une chambre d’hôtel à Cotonou", description: t.description, alternates: alternates(lang, "/reserver") };
}

type Props = { searchParams: Promise<{ arrivee?: string; depart?: string; voyageurs?: string; chambre?: string }> };

export default async function Reserver({ searchParams }: Props) {
  const sp = await searchParams;
  const today = todayISO();
  let checkIn = sp.arrivee && isISODate(sp.arrivee) && sp.arrivee >= today ? sp.arrivee : addDays(today, 1);
  let checkOut = sp.depart && isISODate(sp.depart) ? sp.depart : addDays(checkIn, 2);
  if (checkOut <= checkIn) checkOut = addDays(checkIn, 1);
  if (nightsBetween(checkIn, checkOut) > 60) checkOut = addDays(checkIn, 60);
  const guests = Math.min(3, Math.max(1, Number(sp.voyageurs) || 2));
  const lang = await getLang();
  const t = T[lang];
  const rooms = await availability(checkIn, checkOut, lang);

  return (
    <section className={`paper ${s.page}`}>
      <div className="wrap">
        <h1 className="display" data-split="now" style={{ fontSize: "var(--t-3xl)" }}>
          {t.h1}
        </h1>
        <p className="lede muted measure" style={{ marginTop: 16 }} data-reveal data-delay="0.3">
          {t.lede}
        </p>
        <BookingFlow
          key={`${checkIn}-${checkOut}-${guests}`}
          checkIn={checkIn}
          checkOut={checkOut}
          guests={guests}
          preselect={sp.chambre}
          today={today}
          rooms={rooms.map(({ id, slug, name, tagline, price, capacity, image, left }) => ({ id, slug, name, tagline, price, capacity, image, left }))}
        />
      </div>
    </section>
  );
}
