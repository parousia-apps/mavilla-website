import type { Metadata } from "next";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import MessageForm from "@/components/MessageForm";
import Wave from "@/components/Wave";
import { getLang } from "@/lib/lang";
import { alternates } from "@/lib/seo";
import s from "../pages.module.css";

const T = {
  fr: {
    title: "Salles et événements",
    crumb: "Salles",
    description: "Salle Prestige et Salle Royale à Cotonou : mariages, séminaires, conférences, anniversaires et réceptions, avec restauration sur place.",
    heroAlt: "Réception dans une salle de l’hôtel, éclairage violet",
    hero: <>Vos grands jours, <em>chez nous</em></>,
    lede: "Deux salles, un restaurant et une équipe qui s’occupe de tout : configuration, service, décoration. Les capacités et tarifs sont donnés sur devis.",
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
    formTitle: <>Parlons de votre <Wave>événement</Wave></>,
    formText: "Indiquez la date, le nombre d’invités et ce que vous imaginez. Nous revenons vers vous avec une proposition chiffrée : salle, configuration, menu et options.",
  },
  en: {
    title: "Venues and events",
    crumb: "Venues",
    description: "The Salle Prestige and the Salle Royale in Cotonou: weddings, seminars, conferences, birthdays and receptions, with catering on site.",
    heroAlt: "A reception in one of the hotel’s venues, in purple light",
    hero: <>Your big days, <em>with us</em></>,
    lede: "Two venues, a restaurant and a team that takes care of everything: layout, service, decoration. Capacity and prices are given on request.",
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
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="paper section" id="devis" style={{ paddingTop: 0 }}>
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
