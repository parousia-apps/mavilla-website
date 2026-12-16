import type { Metadata } from "next";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import MessageForm from "@/components/MessageForm";
import Wave from "@/components/Wave";
import s from "../pages.module.css";

export const metadata: Metadata = {
  title: "Salles et événements",
  description: "Salle Prestige et Salle Royale à Cotonou : mariages, séminaires, conférences, anniversaires et réceptions, avec restauration sur place.",
};

const halls = [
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
];

type Props = { searchParams: Promise<{ evenement?: string }> };

export default async function Salles({ searchParams }: Props) {
  const ev = (await searchParams).evenement?.replace(/s$/, "");
  return (
    <>
      <PageHero
        crumb="Salles"
        image="/images/amb.webp"
        alt="Réception dans une salle de l’hôtel, éclairage violet"
        title={<>Vos grands jours, <em>chez nous</em></>}
        lede="Deux salles, un restaurant et une équipe qui s’occupe de tout : configuration, service, décoration. Les capacités et tarifs sont donnés sur devis."
      />

      <section className="paper section">
        <div className={`wrap ${s.halls}`}>
          {halls.map((h, i) => (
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
              Parlons de votre <Wave>événement</Wave>
            </h2>
            <p className="lede muted" style={{ marginTop: 24 }} data-reveal>
              Indiquez la date, le nombre d’invités et ce que vous imaginez. Nous revenons vers vous avec une proposition chiffrée : salle, configuration,
              menu et options.
            </p>
          </div>
          <MessageForm kind="event" defaultEvent={ev} />
        </div>
      </section>
    </>
  );
}
