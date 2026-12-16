import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Wave from "@/components/Wave";
import { findBooking } from "@/lib/data";
import { checkRefToken } from "@/lib/auth";
import { tooMany } from "@/lib/guard";
import { fcfa, hotel, telHref } from "@/lib/hotel";
import { frDate } from "@/lib/pricing";
import s from "../../reserver.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Demande envoyée", robots: { index: false } };

type Props = { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string }> };

export default async function Confirmation({ params, searchParams }: Props) {
  const { ref } = await params;
  const { t } = await searchParams;
  if (!/^MV-[A-Z0-9]{6}$/.test(ref) || !t || !checkRefToken(ref, t)) notFound();
  if (await tooMany("ref", 30, 10 * 60_000)) notFound();
  const b = await findBooking(ref);
  if (!b) notFound();
  const firstName = b.name.split(" ")[0];

  return (
    <section className={`paper ${s.page}`}>
      <div className="wrap">
        <h1 className="display" style={{ fontSize: "var(--t-hero)", lineHeight: 0.95 }} data-split="now">
          {`Merci ${firstName},`} <Wave>c’est noté</Wave>.
        </h1>
        <div className={s.confirm}>
          <div style={{ display: "grid", gap: 20 }} data-reveal data-delay="0.4">
            <p className="lede">
              Votre demande est enregistrée. La réception vous confirme la chambre par téléphone ou par e-mail, en général dans l’heure.
            </p>
            <p className="muted">
              Gardez votre référence : elle vous sera demandée à l’arrivée. Pour modifier ou annuler, appelez le{" "}
              <a className="link num" href={telHref(hotel.phones[0])}>{hotel.phones[0]}</a> ou écrivez-nous sur{" "}
              <a className="link" href={`https://wa.me/${hotel.whatsapp}?text=${encodeURIComponent(`Bonjour, ma réservation ${b.ref}`)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>.
            </p>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 8 }}>
              <Link href="/tourisme" className="btn">Ajouter un circuit</Link>
              <Link href="/" className="btn btn-ghost">Retour à l’accueil</Link>
            </div>
          </div>
          <div className={s.ticket} data-reveal data-delay="0.6">
            <p className="muted">Référence</p>
            <p className={s.ref}>{b.ref}</p>
            <dl>
              <dt>Chambre</dt><dd>{b.room_name}</dd>
              <dt>Arrivée</dt><dd>{frDate(b.check_in)}, dès {hotel.checkIn}</dd>
              <dt>Départ</dt><dd>{frDate(b.check_out)}, avant {hotel.checkOut}</dd>
              <dt>Voyageurs</dt><dd>{b.guests}</dd>
              <dt>Nuits</dt><dd className="num">{b.nights}</dd>
              {b.discount > 0 && (<><dt>Remise</dt><dd className="num">−{fcfa(b.discount)}</dd></>)}
              <dt>Total à régler sur place</dt><dd className="num" style={{ fontWeight: 500 }}>{fcfa(b.total)}</dd>
            </dl>
            <p><span className="status status-pending">En attente de confirmation</span></p>
          </div>
        </div>
      </div>
    </section>
  );
}
