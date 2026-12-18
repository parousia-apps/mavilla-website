import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Wave from "@/components/Wave";
import { fcfa, hotel } from "@/lib/hotel";
import { href } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { alternates } from "@/lib/seo";
import { dishes } from "@/lib/menu";
import s from "../pages.module.css";

const T = {
  fr: {
    title: "Restaurant",
    description: "Le restaurant de l’Hôtel Mavilla à Cotonou : amiwo, ablo, poisson braisé, igname pilée. Salle climatisée, service à table, en chambre ou à emporter.",
    heroAlt: "Salle du restaurant aux colonnes en mosaïque",
    hero: <>À table, <em>à la béninoise</em></>,
    lede: "Une salle lumineuse et climatisée, des tables rondes nappées pour deux et de grandes tables pour les groupes. Cuisine béninoise, africaine et européenne préparée sur place. Ouvert de 7 h à 23 h, petit-déjeuner offert de 7 h à 11 h, bar du rooftop ouvert de 18 h à 23 h.",
    menuTitle: <>La carte du <Wave>moment</Wave></>,
    menuText: "Les grands classiques du pays, préparés avec les produits du marché. Servis à table, en chambre ou à emporter. Les spécialités africaines et européennes changent selon les arrivages : demandez-les en salle.",
    note: "Carte indicative, susceptible d’évoluer selon la saison. Prix en francs CFA.",
    gallery: "La salle en images",
    g: ["Table ronde nappée de satin", "Tables dressées sous l’éclairage du plafond", "Grande table de groupe", "Vue d’ensemble de la salle"],
    groupTitle: <>Un déjeuner de groupe, <em>un séminaire</em> ?</>,
    groupText: "Donnez-nous la date, le nombre de convives et vos envies : l’équipe vous propose un menu et un prix par personne.",
    groupBtn: "Demander un menu de groupe",
    wa: "Commander sur WhatsApp",
  },
  en: {
    title: "Restaurant",
    description: "The Hôtel Mavilla restaurant in Cotonou: amiwo, ablo, grilled fish, pounded yam. Air-conditioned dining room, table service, room service or takeaway.",
    heroAlt: "The restaurant and its mosaic columns",
    hero: <>Dinner, <em>the Beninese way</em></>,
    lede: "A bright, air-conditioned dining room, round tables laid for two and long tables for groups. Beninese, African and European dishes cooked on site. Open from 7 am to 11 pm, free breakfast from 7 to 11 am, rooftop bar open from 6 to 11 pm.",
    menuTitle: <>Today’s <Wave>menu</Wave></>,
    menuText: "The great classics of the country, cooked with produce from the market. Served at the table, in your room or to take away. African and European specials change with what comes in: ask in the dining room.",
    note: "Sample menu, may change with the seasons. Prices in CFA francs.",
    gallery: "The dining room in pictures",
    g: ["A round table in satin linen", "Tables laid under the ceiling lights", "A long table for groups", "The dining room as a whole"],
    groupTitle: <>A group lunch, <em>a seminar</em>?</>,
    groupText: "Tell us the date, the number of guests and what you would like: the team will suggest a menu and a price per person.",
    groupBtn: "Ask for a group menu",
    wa: "Order on WhatsApp",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = T[lang];
  return { title: lang === "en" ? "Beninese restaurant in Cotonou, open 7 am to 11 pm" : "Restaurant béninois à Cotonou, ouvert de 7 h à 23 h", description: t.description, alternates: alternates(lang, "/restaurant") };
}

export default async function Restaurant() {
  const lang = await getLang();
  const t = T[lang];
  const en = lang === "en";
  return (
    <>
      <PageHero crumb={t.title} image="/images/restaurant-5.jpg" alt={t.heroAlt} title={t.hero} lede={t.lede} />

      <section className="paper section">
        <div className="wrap">
          <h2 className="display" data-split style={{ maxWidth: "16ch" }}>
            {t.menuTitle}
          </h2>
          <p className="lede muted measure" style={{ marginTop: 24 }} data-reveal>
            {t.menuText}
          </p>
          <div className={s.dishes} data-reveal-group>
            {dishes.map((d) => {
              const name = en ? d.nameEn : d.name;
              const tag = en ? d.tagEn : d.tag;
              return (
                <article key={d.name} className={s.dish}>
                  <div className={s.dishImg}>
                    <Image src={`/images/menu/${d.img}.jpg`} alt={name} fill sizes="112px" />
                  </div>
                  <div>
                    <div className={s.dishHead}>
                      <h3>{name}</h3>
                      <span>{fcfa(d.price)}</span>
                    </div>
                    <p className="muted" style={{ marginTop: 6 }}>{en ? d.textEn : d.text}</p>
                    {tag && <p className={s.dishTag}>{tag}</p>}
                  </div>
                </article>
              );
            })}
          </div>
          <p className={s.credits}>{t.note}</p>
        </div>
      </section>

      <section className="white section">
        <div className="wrap">
          <h2 className="sr-only">{t.gallery}</h2>
          <div className={s.gallery}>
            <div className={s.g1} data-clip><Image src="/images/restaurant-1.jpg" alt={t.g[0]} fill sizes="60vw" /></div>
            <div className={s.g2} data-reveal data-y="80"><Image src="/images/ch4.jpg" alt={t.g[1]} fill sizes="40vw" /></div>
            <div className={s.g3} data-reveal data-y="60"><Image src="/images/restaurant-4.jpg" alt={t.g[2]} fill sizes="35vw" /></div>
            <div className={s.g4} data-clip><Image src="/images/restaurant-2.jpg" alt={t.g[3]} fill sizes="50vw" /></div>
          </div>
        </div>
      </section>

      <section className="ink section">
        <div className="wrap" style={{ display: "grid", gap: 24, justifyItems: "start" }}>
          <h2 className="display" data-split style={{ maxWidth: "18ch" }}>
            {t.groupTitle}
          </h2>
          <p className="lede muted measure" data-reveal>
            {t.groupText}
          </p>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }} data-reveal>
            <Link href={href(lang, "/salles#devis")} className="btn btn-light">{t.groupBtn}</Link>
            <a href={`https://wa.me/${hotel.whatsapp}`} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">{t.wa}</a>
          </div>
        </div>
      </section>
    </>
  );
}
