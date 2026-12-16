import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import BookingBar from "@/components/BookingBar";
import Wave from "@/components/Wave";
import { getRooms } from "@/lib/data";
import { fcfa, hotel } from "@/lib/hotel";
import s from "../pages.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Chambres",
  description: "Quatre catégories de chambres triples à Cotonou, de 30 000 à 60 000 FCFA la nuit, petit-déjeuner compris.",
};

export default async function Chambres() {
  const rooms = await getRooms();
  return (
    <>
      <PageHero
        crumb="Chambres"
        image="/images/ch3.jpg"
        alt="Chambre Triple Deluxe au mur émeraude"
        title={<>Des chambres <em>pour bien dormir</em></>}
        lede={`Quatre catégories, toutes pour trois personnes au plus, toutes climatisées, toutes avec le petit-déjeuner. Arrivée dès ${hotel.checkIn}, départ avant ${hotel.checkOut}.`}
      />

      <section className="paper section">
        <div className="wrap">
          <div style={{ marginTop: -150, position: "relative", zIndex: 2 }}>
            <BookingBar />
          </div>

          <div className={s.roomList}>
            {rooms.map((r, i) => (
              <article key={r.id} className={s.roomRow} data-flip={i % 2 === 1}>
                <Link href={`/chambres/${r.slug}`} className={`arch-img ${s.roomRowImg}`} data-clip aria-label={`Voir la chambre ${r.name}`}>
                  <Image src={r.image} alt={`Chambre ${r.name}`} fill sizes="(min-width: 900px) 40vw, 100vw" />
                </Link>
                <div className={s.roomRowText}>
                  <h2 className="display" data-split>{r.name}</h2>
                  <p className="lede">{r.tagline}</p>
                  <p className="muted measure" data-reveal>{r.description}</p>
                  <ul className={s.amenities} data-reveal>
                    {r.amenities.map((a) => <li key={a}>{a}</li>)}
                  </ul>
                  <div className={s.priceRow} data-reveal>
                    <p>
                      <span className={`num ${s.bigPrice}`}>{fcfa(r.price)}</span>
                      <span className="muted"> la nuit, jusqu’à {r.capacity} personnes</span>
                    </p>
                    <div className={s.actions}>
                      <Link className="btn" href={`/reserver?chambre=${r.slug}`}>
                        Réserver la {r.name.replace("Triple ", "")} <span className="arrow" aria-hidden="true">→</span>
                      </Link>
                      <Link className="link" href={`/chambres/${r.slug}`}>Détails</Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ink section">
        <div className="wrap">
          <h2 className="display" data-split style={{ maxWidth: "18ch" }}>
            Plus vous restez, <Wave>moins vous payez</Wave>.
          </h2>
          <p className="lede muted measure" style={{ marginTop: 24 }} data-reveal>
            À partir de {hotel.longStayNights} nuits, la remise de {hotel.longStayDiscount} % s’applique d’elle-même au moment de réserver. Pour une mission
            plus longue ou un groupe, écrivez-nous : nous établissons un tarif sur mesure.
          </p>
          <Link href="/contact?sujet=Réservation" className="btn btn-light" style={{ marginTop: 32 }} data-reveal>
            Demander un tarif de groupe
          </Link>
        </div>
      </section>
    </>
  );
}
