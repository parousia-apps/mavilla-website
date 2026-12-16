import type { Metadata } from "next";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import TourForm from "@/components/TourForm";
import Wave from "@/components/Wave";
import { getTours } from "@/lib/data";
import { fcfa, hotel } from "@/lib/hotel";
import { addDays, todayISO } from "@/lib/pricing";
import s from "./tourisme.module.css";
import p from "../pages.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Tourisme et circuits",
  description: "Circuits guidés au départ de l’Hôtel Mavilla : Cotonou, Ouidah, Ganvié, Porto-Novo et Agoualand. Transport compris, −10 % en combinant plusieurs étapes.",
};

export default async function Tourisme() {
  const tours = await getTours();
  return (
    <>
      <PageHero
        crumb="Tourisme"
        image="/images/tourisme.webp"
        alt="Maisons sur pilotis de Ganvié au crépuscule"
        title={<>Visiter <em>le Bénin</em></>}
        lede="Nos guides vous emmènent à la journée vers les lieux qui racontent le pays : la cité lacustre de Ganvié, la mémoire de Ouidah, les palais de Porto-Novo. Visite guidée et transport compris."
      />

      <section className="paper section">
        <div className="wrap">
          <blockquote className={s.quote} data-split>
            Voyager, c’est voir le monde tel qu’il est, et non pas comme on voudrait <Wave>qu’il soit</Wave>.
          </blockquote>
        </div>
      </section>

      {tours.map((t, i) => (
        <section key={t.id} id={t.slug} className={`${i % 2 ? "white" : "ink"} ${s.tour}`}>
          <div className={`wrap ${s.tourGrid}`} data-flip={i % 2 === 1}>
            <div className={`arch-img ${s.tourImg}`} data-reveal data-y="80">
              <Image src={t.image} alt={t.name} fill sizes="(min-width: 900px) 42vw, 100vw" />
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
                <span className="num">{fcfa(t.price)}</span> <span className="muted">par personne, guide et transport compris</span>
              </p>
            </div>
          </div>
        </section>
      ))}

      <section className="red section">
        <div className={`wrap ${s.package}`}>
          <h2 className="display" data-split>
            Combinez les étapes, <em>gagnez 10 %</em>.
          </h2>
          <p className="lede" data-reveal>
            Le tarif package s’applique dès deux étapes réservées ensemble, pour vous comme pour un groupe. La vie est un voyage, et ceux qui voyagent vivent deux fois.
          </p>
        </div>
      </section>

      <section className="paper section" id="reserver-circuit">
        <div className={`wrap ${p.formGrid}`}>
          <div>
            <h2 className="display" data-split>
              Réserver <Wave>votre circuit</Wave>
            </h2>
            <p className="lede muted" style={{ marginTop: 24 }} data-reveal>
              Choisissez vos étapes, la date et le nombre de voyageurs. Le total s’affiche en direct, réduction package comprise. L’équipe vous rappelle pour fixer
              l’heure de départ.
            </p>
            <p className="muted" style={{ marginTop: 24 }} data-reveal>
              Une question avant de réserver ? Appelez le <a className="link num" href={`tel:${hotel.phones[1].replace(/\s/g, "")}`}>{hotel.phones[1]}</a>.
            </p>
          </div>
          <TourForm tours={tours.map(({ id, region, price }) => ({ id, region, price }))} minDate={addDays(todayISO(), 1)} />
        </div>
      </section>
    </>
  );
}
