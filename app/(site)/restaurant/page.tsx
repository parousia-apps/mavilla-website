import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Wave from "@/components/Wave";
import { fcfa, hotel } from "@/lib/hotel";
import { dishes } from "@/lib/menu";
import s from "../pages.module.css";

export const metadata: Metadata = {
  title: "Restaurant",
  description: "Le restaurant de l’Hôtel Mavilla à Cotonou : amiwo, ablo, poisson braisé, igname pilée. Salle climatisée, service à table, en chambre ou à emporter.",
};

export default function Restaurant() {
  return (
    <>
      <PageHero
        crumb="Restaurant"
        image="/images/restaurant-5.jpg"
        alt="Salle du restaurant aux colonnes en mosaïque"
        title={<>À table, <em>à la béninoise</em></>}
        lede="Une salle lumineuse et climatisée, des tables rondes nappées pour deux et de grandes tables pour les groupes. Cuisine béninoise, africaine et européenne préparée sur place. Ouvert de 7 h à 23 h, petit-déjeuner offert de 7 h à 10 h."
      />

      <section className="paper section">
        <div className="wrap">
          <h2 className="display" data-split style={{ maxWidth: "16ch" }}>
            La carte du <Wave>moment</Wave>
          </h2>
          <p className="lede muted measure" style={{ marginTop: 24 }} data-reveal>
            Les grands classiques du pays, préparés avec les produits du marché. Servis à table, en chambre ou à emporter.
            Les spécialités africaines et européennes changent selon les arrivages : demandez-les en salle.
          </p>
          <div className={s.dishes} data-reveal-group>
            {dishes.map((d) => (
              <article key={d.name} className={s.dish}>
                <div className={s.dishImg}>
                  <Image src={`/images/menu/${d.img}.jpg`} alt={d.name} fill sizes="112px" />
                </div>
                <div>
                  <div className={s.dishHead}>
                    <h3>{d.name}</h3>
                    <span>{fcfa(d.price)}</span>
                  </div>
                  <p className="muted" style={{ marginTop: 6 }}>{d.text}</p>
                  {d.tag && <p className={s.dishTag}>{d.tag}</p>}
                </div>
              </article>
            ))}
          </div>
          <p className={s.credits}>
            Carte indicative, susceptible d’évoluer selon la saison. Prix en francs CFA.
          </p>
        </div>
      </section>

      <section className="white section">
        <div className="wrap">
          <h2 className="sr-only">La salle en images</h2>
          <div className={s.gallery}>
            <div className={s.g1} data-clip><Image src="/images/restaurant-1.jpg" alt="Table ronde nappée de satin" fill sizes="60vw" /></div>
            <div className={s.g2} data-reveal data-y="80"><Image src="/images/ch4.jpg" alt="Tables dressées sous l’éclairage du plafond" fill sizes="40vw" /></div>
            <div className={s.g3} data-reveal data-y="60"><Image src="/images/restaurant-4.jpg" alt="Grande table de groupe" fill sizes="35vw" /></div>
            <div className={s.g4} data-clip><Image src="/images/restaurant-2.jpg" alt="Vue d’ensemble de la salle" fill sizes="50vw" /></div>
          </div>
        </div>
      </section>

      <section className="ink section">
        <div className="wrap" style={{ display: "grid", gap: 24, justifyItems: "start" }}>
          <h2 className="display" data-split style={{ maxWidth: "18ch" }}>
            Un déjeuner de groupe, <em>un séminaire</em> ?
          </h2>
          <p className="lede muted measure" data-reveal>
            Donnez-nous la date, le nombre de convives et vos envies : l’équipe vous propose un menu et un prix par personne.
          </p>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }} data-reveal>
            <Link href="/salles#devis" className="btn btn-light">Demander un menu de groupe</Link>
            <a href={`https://wa.me/${hotel.whatsapp}`} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">Commander sur WhatsApp</a>
          </div>
        </div>
      </section>
    </>
  );
}
