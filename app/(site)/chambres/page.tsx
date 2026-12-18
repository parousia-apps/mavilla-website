import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import BookingBar from "@/components/BookingBar";
import Wave from "@/components/Wave";
import { getRooms } from "@/lib/data";
import { fcfa, hotel } from "@/lib/hotel";
import { href } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { alternates } from "@/lib/seo";
import s from "../pages.module.css";

export const dynamic = "force-dynamic";

const T = {
  fr: {
    title: "Chambres",
    description: "Quatre catégories de chambres triples à Cotonou, de 30 000 à 60 000 FCFA la nuit, petit-déjeuner compris.",
    heroAlt: "Chambre Triple Deluxe au mur émeraude",
    hero: <>Des chambres <em>pour bien dormir</em></>,
    lede: `Quatre catégories, toutes pour trois personnes au plus, toutes climatisées, toutes avec le petit-déjeuner. Arrivée dès ${hotel.checkIn}, départ avant ${hotel.checkOut}.`,
    see: (n: string) => `Voir la chambre ${n}`,
    alt: (n: string) => `Chambre ${n}`,
    night: (c: number) => ` la nuit, jusqu’à ${c} personnes`,
    book: (n: string) => `Réserver la ${n}`,
    details: "Détails",
    longTitle: <>Plus vous restez, <Wave>moins vous payez</Wave>.</>,
    longText: `À partir de ${hotel.longStayNights} nuits, la remise de ${hotel.longStayDiscount} % s’applique d’elle-même au moment de réserver. Pour une mission plus longue ou un groupe, écrivez-nous : nous établissons un tarif sur mesure.`,
    group: "Demander un tarif de groupe",
  },
  en: {
    title: "Rooms",
    description: "Four categories of triple rooms in Cotonou, from 30,000 to 60,000 FCFA a night, breakfast included.",
    heroAlt: "The Triple Deluxe room with its emerald wall",
    hero: <>Rooms <em>made for a good night’s sleep</em></>,
    lede: "Four categories, each for up to three guests, all air-conditioned, all with breakfast. Check-in from 1 pm, check-out by noon.",
    see: (n: string) => `See the ${n} room`,
    alt: (n: string) => `${n} room`,
    night: (c: number) => ` per night, up to ${c} guests`,
    book: (n: string) => `Book the ${n}`,
    details: "Details",
    longTitle: <>The longer you stay, <Wave>the less you pay</Wave>.</>,
    longText: `From ${hotel.longStayNights} nights, a ${hotel.longStayDiscount}% discount is applied automatically when you book. For a longer assignment or a group, write to us and we will quote a tailored rate.`,
    group: "Ask for a group rate",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = T[lang];
  return { title: lang === "en" ? "Rooms in Cotonou from 30,000 FCFA, breakfast included" : "Chambres à Cotonou dès 30 000 FCFA, petit-déjeuner compris", description: t.description, alternates: alternates(lang, "/chambres") };
}

export default async function Chambres() {
  const lang = await getLang();
  const t = T[lang];
  const rooms = await getRooms(false, lang);
  return (
    <>
      <PageHero crumb={t.title} image="/images/ch3.jpg" alt={t.heroAlt} title={t.hero} lede={t.lede} />

      <section className="paper section">
        <div className="wrap">
          <div style={{ marginTop: -150, position: "relative", zIndex: 2 }}>
            <BookingBar lang={lang} />
          </div>

          <div className={s.roomList}>
            {rooms.map((r, i) => (
              <article key={r.id} className={s.roomRow} data-flip={i % 2 === 1}>
                <Link href={href(lang, `/chambres/${r.slug}`)} className={`arch-img ${s.roomRowImg}`} data-clip aria-label={t.see(r.name)}>
                  <Image src={r.image} alt={t.alt(r.name)} fill sizes="(min-width: 900px) 40vw, 100vw" />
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
                      <span className="muted">{t.night(r.capacity)}</span>
                    </p>
                    <div className={s.actions}>
                      <Link className="btn" href={href(lang, `/reserver?chambre=${r.slug}`)}>
                        {t.book(r.name.replace("Triple ", ""))} <span className="arrow" aria-hidden="true">→</span>
                      </Link>
                      <Link className="link" href={href(lang, `/chambres/${r.slug}`)}>{t.details}</Link>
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
            {t.longTitle}
          </h2>
          <p className="lede muted measure" style={{ marginTop: 24 }} data-reveal>
            {t.longText}
          </p>
          <Link href={href(lang, "/contact?sujet=Réservation")} className="btn btn-light" style={{ marginTop: 32 }} data-reveal>
            {t.group}
          </Link>
        </div>
      </section>
    </>
  );
}
