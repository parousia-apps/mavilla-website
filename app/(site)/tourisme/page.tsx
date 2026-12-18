import type { Metadata } from "next";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import TourForm from "@/components/TourForm";
import Wave from "@/components/Wave";
import { getTours } from "@/lib/data";
import { fcfa, hotel, focusOf } from "@/lib/hotel";
import { getLang } from "@/lib/lang";
import { abs, SITE } from "@/lib/seo";
import { href } from "@/lib/i18n";
import JsonLd from "@/components/JsonLd";
import { alternates } from "@/lib/seo";
import { addDays, todayISO } from "@/lib/pricing";
import s from "./tourisme.module.css";
import p from "../pages.module.css";

export const dynamic = "force-dynamic";

const T = {
  fr: {
    title: "Tourisme et circuits",
    crumb: "Tourisme",
    description: "Circuits guidés au départ de l’Hôtel Mavilla : Cotonou, Ouidah, Ganvié, Porto-Novo et Agoualand. Transport compris, −10 % en combinant plusieurs étapes.",
    heroAlt: "Maisons sur pilotis de Ganvié au crépuscule",
    hero: <>Visiter <em>le Bénin</em></>,
    lede: "Nos guides vous emmènent à la journée vers les lieux qui racontent le pays : la cité lacustre de Ganvié, la mémoire de Ouidah, les palais de Porto-Novo. Visite guidée et transport compris.",
    quote: <>Voyager, c’est voir le monde tel qu’il est, et non pas comme on voudrait <Wave>qu’il soit</Wave>.</>,
    pp: "par personne, guide et transport compris",
    packTitle: <>Combinez les étapes, <em>gagnez 10 %</em>.</>,
    packText: "Le tarif package s’applique dès deux étapes réservées ensemble, pour vous comme pour un groupe. La vie est un voyage, et ceux qui voyagent vivent deux fois.",
    formTitle: <>Réserver <Wave>votre circuit</Wave></>,
    formText: "Choisissez vos étapes, la date et le nombre de voyageurs. Le total s’affiche en direct, réduction package comprise. L’équipe vous rappelle pour fixer l’heure de départ.",
    call: "Une question avant de réserver ? Appelez le",
  },
  en: {
    title: "Tours and excursions",
    crumb: "Tours",
    description: "Guided tours from Hôtel Mavilla: Cotonou, Ouidah, Ganvié, Porto-Novo and Agoualand. Transport included, 10% off when you combine several stops.",
    heroAlt: "Ganvié’s stilt houses at dusk",
    hero: <>Discover <em>Benin</em></>,
    lede: "Our guides take you out for the day to the places that tell the country’s story: the lake village of Ganvié, the memory of Ouidah, the palaces of Porto-Novo. Guided visit and transport included.",
    quote: <>To travel is to see the world as it is, not as we would like <Wave>it to be</Wave>.</>,
    pp: "per person, guide and transport included",
    packTitle: <>Combine the stops, <em>save 10%</em>.</>,
    packText: "The package rate applies as soon as you book two stops together, for you or for a group. Life is a journey, and those who travel live twice.",
    formTitle: <>Book <Wave>your tour</Wave></>,
    formText: "Choose your stops, the date and the number of travellers. The total updates as you go, package discount included. The team will call you back to set the departure time.",
    call: "A question before you book? Call",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = T[lang];
  return { title: lang === "en" ? "Day tours to Ouidah, Ganvié and Porto-Novo from Cotonou" : "Circuits Ouidah, Ganvié, Porto-Novo au départ de Cotonou", description: t.description, alternates: alternates(lang, "/tourisme") };
}

export default async function Tourisme() {
  const lang = await getLang();
  const tt = T[lang];
  const tours = await getTours(false, lang);
  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: lang === "en" ? "Guided day tours from Hôtel Mavilla" : "Circuits guidés au départ de l’Hôtel Mavilla",
    itemListElement: tours.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      item: {
        "@type": "TouristTrip",
        name: t.name,
        description: t.summary,
        image: SITE + t.image,
        url: abs(href(lang, "/tourisme")),
        touristType: lang === "en" ? "Day trip" : "Excursion à la journée",
        itinerary: { "@type": "Place", name: t.region, address: { "@type": "PostalAddress", addressLocality: t.region, addressCountry: "BJ" } },
        provider: { "@id": `${SITE}/#hotel` },
        offers: { "@type": "Offer", price: t.price, priceCurrency: "XOF", description: tt.pp },
      },
    })),
  };
  return (
    <>
      <JsonLd data={schema} />
      <PageHero crumb={tt.crumb} image="/images/tourisme.webp" alt={tt.heroAlt} title={tt.hero} lede={tt.lede} />

      <section className="paper section">
        <div className="wrap">
          <blockquote className={s.quote} data-split>
            {tt.quote}
          </blockquote>
        </div>
      </section>

      {tours.map((t, i) => (
        <section key={t.id} id={t.slug} className={`${i % 2 ? "white" : "ink"} ${s.tour}`}>
          <div className={`wrap ${s.tourGrid}`} data-flip={i % 2 === 1}>
            <div className={`arch-img ${s.tourImg}`} data-reveal data-y="80">
              <Image src={t.image} alt={t.name} fill sizes="(min-width: 900px) 42vw, 100vw" style={focusOf(t.image)} />
            </div>
            <div className={s.tourText}>
              <p className={s.index} aria-hidden="true">
                {t.region}
              </p>
              <h2 className="display" data-split>{t.name}</h2>
              <p className="lede muted" data-reveal>{t.summary}</p>
              <ul className={s.highlights} data-reveal-group>
                {t.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
              <p className={s.price} data-reveal>
                <span className="num">{fcfa(t.price)}</span> <span className="muted">{tt.pp}</span>
              </p>
            </div>
          </div>
        </section>
      ))}

      <section className="red section">
        <div className={`wrap ${s.package}`}>
          <h2 className="display" data-split>
            {tt.packTitle}
          </h2>
          <p className="lede" data-reveal>
            {tt.packText}
          </p>
        </div>
      </section>

      <section className="paper section" id="reserver-circuit">
        <div className={`wrap ${p.formGrid}`}>
          <div>
            <h2 className="display" data-split>
              {tt.formTitle}
            </h2>
            <p className="lede muted" style={{ marginTop: 24 }} data-reveal>
              {tt.formText}
            </p>
            <p className="muted" style={{ marginTop: 24 }} data-reveal>
              {tt.call} <a className="link num" href={`tel:${hotel.phones[1].replace(/\s/g, "")}`}>{hotel.phones[1]}</a>.
            </p>
          </div>
          <TourForm tours={tours.map(({ id, region, price }) => ({ id, region, price }))} minDate={addDays(todayISO(), 1)} />
        </div>
      </section>
    </>
  );
}
