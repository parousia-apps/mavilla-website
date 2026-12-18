import type { Metadata } from "next";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import MessageForm from "@/components/MessageForm";
import Wave from "@/components/Wave";
import { getLang } from "@/lib/lang";
import { fcfa } from "@/lib/hotel";
import { alternates } from "@/lib/seo";
import s from "../pages.module.css";

const VENUES = [
  { name: "Salle Prestige", price: 350000 },
  { name: "Salle Amazone", price: 250000 },
  { name: "Salle Royale", price: 250000 },
  { name: "Salle Vision", price: 150000 },
  { name: "Rooftop", price: 150000 },
  { name: "Salle ABS", price: 50000 },
];
const priceOf = (name: string) => VENUES.find((v) => v.name === name)?.price;

const T = {
  fr: {
    title: "Salles et événements",
    crumb: "Salles",
    description: "Six salles à Cotonou, de 50 000 à 350 000 FCFA : Prestige, Amazone, Royale, Vision, Rooftop et ABS. Mariages, séminaires, conférences et réceptions, avec restauration sur place.",
    heroAlt: "Réception dans une salle de l’hôtel, éclairage violet",
    hero: <>Vos grands jours, <em>chez nous</em></>,
    lede: "Six espaces, du salon de réunion au rooftop, un restaurant et une équipe qui s’occupe de tout : configuration, service, décoration.",
    halls: [
      {
        name: "Salle Prestige",
        img: "/images/salle-prestige.jpg",
        alt: "Salle Prestige dressée en banquet, nappes blanches et chaises rouges",
        text: "La grande salle de réception : banquets, mariages, dîners de gala. Tables dressées, buffet chaud et éclairage d’ambiance réglable.",
        uses: ["Mariages", "Anniversaires", "Réceptions", "Dîners de gala"],
      },
      {
        name: "Salle Royale",
        img: "/images/event-prestige.jpg",
        alt: "Salle Royale en configuration séminaire, table en U",
        text: "La salle de travail : table en U, configuration théâtre ou classe, écran et climatisation. Pauses et déjeuners servis par le restaurant.",
        uses: ["Séminaires", "Conférences", "Formations", "Réunions"],
      },
    ],
    listTitle: <>Nos six <em>espaces</em></>,
    listNote: "Tarifs indicatifs. La formule exacte (durée, configuration, restauration) est confirmée sur devis.",
    indicative: "Tarif indicatif",
    quote: "Demander un devis",
    formTitle: <>Parlons de votre <Wave>événement</Wave></>,
    formText: "Indiquez la date, le nombre d’invités et ce que vous imaginez. Nous revenons vers vous avec une proposition chiffrée : salle, configuration, menu et options.",
  },
  en: {
    title: "Venues and events",
    crumb: "Venues",
    description: "Six venues in Cotonou, from 50,000 to 350,000 FCFA: Prestige, Amazone, Royale, Vision, Rooftop and ABS. Weddings, seminars, conferences and receptions, with catering on site.",
    heroAlt: "A reception in one of the hotel’s venues, in purple light",
    hero: <>Your big days, <em>with us</em></>,
    lede: "Six spaces, from a meeting room to the rooftop, a restaurant and a team that takes care of everything: layout, service, decoration.",
    halls: [
      {
        name: "Salle Prestige",
        img: "/images/salle-prestige.jpg",
        alt: "The Salle Prestige set for a banquet, white tablecloths and red chairs",
        text: "The large reception hall: banquets, weddings, gala dinners. Laid tables, hot buffet and adjustable mood lighting.",
        uses: ["Weddings", "Birthdays", "Receptions", "Gala dinners"],
      },
      {
        name: "Salle Royale",
        img: "/images/event-prestige.jpg",
        alt: "The Salle Royale set up for a seminar, U-shaped table",
        text: "The working room: U-shaped table, theatre or classroom layout, screen and air conditioning. Breaks and lunches served by the restaurant.",
        uses: ["Seminars", "Conferences", "Training days", "Meetings"],
      },
    ],
    listTitle: <>Our six <em>spaces</em></>,
    listNote: "Indicative prices. The exact package (duration, layout, catering) is confirmed in a quote.",
    indicative: "Indicative price",
    quote: "Request a quote",
    formTitle: <>Tell us about your <Wave>event</Wave></>,
    formText: "Give us the date, the number of guests and what you have in mind. We will come back to you with a costed proposal: venue, layout, menu and options.",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = T[lang];
  return { title: lang === "en" ? "Wedding, reception and conference venues in Cotonou" : "Salles de mariage, réception et séminaire à Cotonou", description: t.description, alternates: alternates(lang, "/salles") };
}

type Props = { searchParams: Promise<{ evenement?: string }> };

export default async function Salles({ searchParams }: Props) {
  const t = T[await getLang()];
  const ev = (await searchParams).evenement?.replace(/s$/, "");
  return (
    <>
      <PageHero crumb={t.crumb} image="/images/amb.webp" alt={t.heroAlt} title={t.hero} lede={t.lede} />

      <section className="paper section">
        <div className={`wrap ${s.halls}`}>
          {t.halls.map((h, i) => (
            <article key={h.name} className={s.hall} data-flip={i % 2 === 1}>
              <div className={`frame ${s.hallImg}`} data-clip>
                <Image src={h.img} alt={h.alt} fill sizes="(min-width: 900px) 55vw, 100vw" />
              </div>
              <div style={{ display: "grid", gap: 20 }}>
                <h2 className="display" data-split>{h.name}</h2>
                <p className="lede muted" data-reveal>{h.text}</p>
                <ul className={s.amenities} data-reveal>
                  {h.uses.map((u) => <li key={u}>{u}</li>)}
                </ul>
                {priceOf(h.name) && <p data-reveal><span className="muted">{t.indicative} </span><span className={`num ${s.hallPrice}`}>{fcfa(priceOf(h.name)!)}</span></p>}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="ink section">
        <div className="wrap">
          <h2 className="display" data-split>{t.listTitle}</h2>
          <ol className={s.venues} role="list" data-reveal-group>
            {VENUES.map((v, i) => (
              <li key={v.name}>
                <span className={`num ${s.venueNum}`} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                <span className={s.venueName}>{v.name}</span>
                <span className={s.venueLine} aria-hidden="true" />
                <span className={`num ${s.venuePrice}`}>{fcfa(v.price)}</span>
              </li>
            ))}
          </ol>
          <p className={s.venueNote} data-reveal>{t.listNote}</p>
          <a className="btn btn-light" href="#devis" style={{ marginTop: 32 }}>{t.quote} <span className="arrow" aria-hidden="true">→</span></a>
        </div>
      </section>

      <section className="paper section" id="devis">
        <div className={`wrap ${s.formGrid}`}>
          <div>
            <h2 className="display" data-split>
              {t.formTitle}
            </h2>
            <p className="lede muted" style={{ marginTop: 24 }} data-reveal>
              {t.formText}
            </p>
          </div>
          <MessageForm kind="event" defaultEvent={ev} />
        </div>
      </section>
    </>
  );
}
