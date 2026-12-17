import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Wave from "@/components/Wave";
import { findBooking } from "@/lib/data";
import { checkRefToken } from "@/lib/auth";
import { tooMany } from "@/lib/guard";
import { fcfa, hotel, telHref } from "@/lib/hotel";
import { href } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { longDate } from "@/lib/pricing";
import s from "../../reserver.module.css";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getLang()) === "en" ? "Request sent" : "Demande envoyée", robots: { index: false } };
}

const T = {
  fr: {
    thanks: (n: string) => `Merci ${n},`,
    noted: "c’est noté",
    saved: "Votre demande est enregistrée. La réception vous confirme la chambre par téléphone ou par e-mail, en général dans l’heure.",
    keep: "Gardez votre référence : elle vous sera demandée à l’arrivée. Pour modifier ou annuler, appelez le",
    orWa: "ou écrivez-nous sur",
    waText: (r: string) => `Bonjour, ma réservation ${r}`,
    addTour: "Ajouter un circuit",
    home: "Retour à l’accueil",
    ref: "Référence",
    room: "Chambre",
    in: "Arrivée",
    inAt: `dès ${hotel.checkIn}`,
    out: "Départ",
    outAt: `avant ${hotel.checkOut}`,
    guests: "Voyageurs",
    nights: "Nuits",
    discount: "Remise",
    total: "Total à régler sur place",
    pending: "En attente de confirmation",
  },
  en: {
    thanks: (n: string) => `Thank you ${n},`,
    noted: "it’s noted",
    saved: "Your request has been saved. The front desk will confirm your room by phone or email, usually within the hour.",
    keep: "Keep your reference: you will be asked for it on arrival. To change or cancel, call",
    orWa: "or message us on",
    waText: (r: string) => `Hello, my booking ${r}`,
    addTour: "Add a tour",
    home: "Back to the home page",
    ref: "Reference",
    room: "Room",
    in: "Check-in",
    inAt: "from 1 pm",
    out: "Check-out",
    outAt: "by noon",
    guests: "Guests",
    nights: "Nights",
    discount: "Discount",
    total: "Total to pay at the hotel",
    pending: "Awaiting confirmation",
  },
};

type Props = { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string }> };

export default async function Confirmation({ params, searchParams }: Props) {
  const { ref } = await params;
  const { t } = await searchParams;
  if (!/^MV-[A-Z0-9]{6}$/.test(ref) || !t || !checkRefToken(ref, t)) notFound();
  if (await tooMany("ref", 30, 10 * 60_000)) notFound();
  const b = await findBooking(ref);
  if (!b) notFound();
  const firstName = b.name.split(" ")[0];
  const lang = await getLang();
  const L = T[lang];

  return (
    <section className={`paper ${s.page}`}>
      <div className="wrap">
        <h1 className="display" style={{ fontSize: "var(--t-hero)", lineHeight: 0.95 }} data-split="now">
          {L.thanks(firstName)} <Wave>{L.noted}</Wave>.
        </h1>
        <div className={s.confirm}>
          <div style={{ display: "grid", gap: 20 }} data-reveal data-delay="0.4">
            <p className="lede">
              {L.saved}
            </p>
            <p className="muted">
              {L.keep}{" "}
              <a className="link num" href={telHref(hotel.phones[0])}>{hotel.phones[0]}</a> {L.orWa}{" "}
              <a className="link" href={`https://wa.me/${hotel.whatsapp}?text=${encodeURIComponent(L.waText(b.ref))}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>.
            </p>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 8 }}>
              <Link href={href(lang, "/tourisme")} className="btn">{L.addTour}</Link>
              <Link href={href(lang, "/")} className="btn btn-ghost">{L.home}</Link>
            </div>
          </div>
          <div className={s.ticket} data-reveal data-delay="0.6">
            <p className="muted">{L.ref}</p>
            <p className={s.ref}>{b.ref}</p>
            <dl>
              <dt>{L.room}</dt><dd>{b.room_name}</dd>
              <dt>{L.in}</dt><dd>{longDate(b.check_in, lang)}, {L.inAt}</dd>
              <dt>{L.out}</dt><dd>{longDate(b.check_out, lang)}, {L.outAt}</dd>
              <dt>{L.guests}</dt><dd>{b.guests}</dd>
              <dt>{L.nights}</dt><dd className="num">{b.nights}</dd>
              {b.discount > 0 && (<><dt>{L.discount}</dt><dd className="num">−{fcfa(b.discount)}</dd></>)}
              <dt>{L.total}</dt><dd className="num" style={{ fontWeight: 500 }}>{fcfa(b.total)}</dd>
            </dl>
            <p><span className="status status-pending">{L.pending}</span></p>
          </div>
        </div>
      </div>
    </section>
  );
}
