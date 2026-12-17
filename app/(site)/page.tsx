import Image from "next/image";
import Link from "next/link";
import BookingBar from "@/components/BookingBar";
import HeroSlides from "@/components/HeroSlides";
import RouteMap from "@/components/RouteMap";
import { getRooms, getTours } from "@/lib/data";
import { fcfa, hotel } from "@/lib/hotel";
import s from "./home.module.css";

export const dynamic = "force-dynamic";

const slides = [
  { src: "/images/restaurant-6.jpg", alt: "La salle à manger, ses colonnes en mosaïque et ses rideaux dorés", caption: "La salle à manger" },
  { src: "/images/tourisme.webp", alt: "Les maisons sur pilotis de Ganvié au crépuscule", caption: "Ganvié, à une heure de l’hôtel" },
  { src: "/images/ch3.jpg", alt: "La chambre Triple Deluxe et son mur émeraude", caption: "La chambre Deluxe" },
  { src: "/images/salle-prestige.jpg", alt: "La Salle Prestige dressée pour un banquet", caption: "La Salle Prestige" },
];

const dishes = ["Amiwo au poulet", "Ablo et poisson frit", "Pâte de maïs, sauce gombo", "Atassi", "Poisson braisé et aloko", "Igname pilée, sauce arachide", "Télibo", "Ananas pain de sucre"];
const events = ["Mariages", "Séminaires", "Conférences", "Anniversaires", "Formations", "Réceptions"];

export default async function Home() {
  const [rooms, tours] = await Promise.all([getRooms(), getTours()]);
  const from = Math.min(...rooms.map((r) => r.price));

  return (
    <>
      <section className={`ink ${s.hero}`}>
        <HeroSlides slides={slides} />
        <div className={`wrap ${s.heroText}`}>
          <h1 className={s.heroTitle} data-split="now" data-delay="0.2">
            L’hospitalité béninoise, <em>au cœur de Cotonou</em>
          </h1>
        </div>
        <div className={`wrap ${s.heroBar}`} data-reveal data-delay="1.1" data-y="24">
          <BookingBar />
        </div>
      </section>

      <section className={`white section ${s.welcome}`}>
        <div className={`wrap ${s.welcomeGrid}`}>
          <div className={`frame ${s.wBig}`} data-clip>
            <Image src="/images/hall.webp" alt="La réception de l’hôtel et son comptoir de marbre gravé du losange Mavilla" fill sizes="(min-width: 900px) 40vw, 100vw" />
          </div>
          <div className={s.wText}>
            <h2 className="display" data-split>
              Bienvenue <em>à Mavilla</em>
            </h2>
            <p className="lede" data-reveal>
              Une maison à taille humaine, à Akpakpa, au cœur de Cotonou. Ici, on vous accueille par votre nom, on vous conseille un
              maquis pour le soir, et on vous réveille à l’heure pour partir à Ganvié.
            </p>
            <p className="muted" data-reveal>
              Quatre étages desservis par ascenseur, un restaurant climatisé, deux salles de réception et, tout en haut, un bar sur le rooftop.
              Le petit-déjeuner est compris, le parking et la navette aéroport sont gratuits.
            </p>
            <Link href="/visite" className="more" data-reveal>
              Entrer dans l’hôtel <span className="arrow" aria-hidden="true">→</span>
            </Link>
          </div>
          <div className={`frame ${s.wSmall}`} data-reveal data-y="120">
            <Image src="/images/facade-hotel.webp" alt="La façade de l’Hôtel Mavilla, rue 1458" fill sizes="(min-width: 900px) 22vw, 60vw" />
          </div>
        </div>
        <dl className={`wrap ${s.figures}`} data-reveal-group>
          <div>
            <dd className="num" data-count="4">4</dd>
            <dt>étages desservis par ascenseur, avec un bar sur le rooftop</dt>
          </div>
          <div>
            <dd className="num" data-count={tours.length}>{tours.length}</dd>
            <dt>circuits guidés au départ de l’hôtel</dt>
          </div>
          <div>
            <dd className="num" data-count={hotel.longStayDiscount} data-prefix="−" data-suffix=" %">−{hotel.longStayDiscount} %</dd>
            <dt>dès {hotel.longStayNights} nuits</dt>
          </div>
          <div>
            <dd className="num">{String(hotel.rating).replace(".", ",")}</dd>
            <dt>sur 10, la note des voyageurs</dt>
          </div>
        </dl>
      </section>

      <div>
        <section className={`ink ${s.rooms}`} data-hscroll>
          <div className={s.roomsTrack} data-hscroll-track>
            <div className={s.roomsIntro}>
              <h2 className="display" data-split>
                Nos chambres, <em>à votre rythme</em>
              </h2>
              <p className="lede muted" data-reveal>
                Toutes accueillent jusqu’à trois personnes, toutes sont climatisées, et le petit-déjeuner est offert chaque matin de 7 h à 10 h.
                À partir de <span className="num">{fcfa(from)}</span> la nuit.
              </p>
              <Link href="/chambres" className="more" data-reveal>
                Comparer les chambres <span className="arrow" aria-hidden="true">→</span>
              </Link>
            </div>
            {rooms.map((r, i) => (
              <Link key={r.id} href={`/chambres/${r.slug}`} className={s.roomCard} data-tall={i % 2 === 0}>
                <div className={`frame ${s.roomImg}`}>
                  <Image src={r.image} alt={`Chambre ${r.name}`} fill sizes="(min-width: 900px) 30vw, 85vw" />
                </div>
                <div className={s.roomMeta}>
                  <h3 className="h3">{r.name}</h3>
                  <p className="muted">{r.tagline}</p>
                  <p className={s.roomPrice}>
                    <span className="num">{fcfa(r.price)}</span> <span className="muted">la nuit</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className={`ink-2 ${s.tour}`}>
        <div className={s.tourImg} data-clip>
          <Image src="/images/hall-1.webp" alt="Le salon de l’hôtel et ses canapés orange" fill sizes="100vw" />
        </div>
        <div className={`narrow center ${s.tourText}`}>
          <h2 className="display" data-split>
            Visitez l’hôtel <em>avant d’arriver</em>
          </h2>
          <p className="lede" data-reveal>
            De la rue à votre chambre : passez les portes, regardez autour de vous, arrêtez-vous sur les détails.
          </p>
          <Link href="/visite" className="btn btn-light" data-reveal>
            Commencer la visite <span className="arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section className={`paper section ${s.resto}`}>
        <div className={`wrap ${s.restoGrid}`}>
          <div className={s.restoText}>
            <h2 className="display" data-split>
              La cuisine du Bénin, <em>servie à table</em>
            </h2>
            <p className="lede" data-reveal>
              Rideaux dorés, colonnes en mosaïque et sol de marbre sombre. On y sert le petit-déjeuner chaque matin, puis les recettes béninoises,
              africaines et européennes, à table, en chambre ou à emporter.
            </p>
            <Link href="/restaurant" className="more" data-reveal>
              Voir la carte <span className="arrow" aria-hidden="true">→</span>
            </Link>
          </div>
          <div className={s.restoImgs}>
            <div className={`frame ${s.rBig}`} data-clip>
              <Image src="/images/restaurant-5.jpg" alt="La salle du restaurant, ses colonnes et ses tables dressées" fill sizes="(min-width: 900px) 50vw, 100vw" />
            </div>
            <div className={`frame ${s.rSmall}`} data-reveal data-y="100">
              <Image src="/images/restaurant-1.jpg" alt="Une table ronde nappée de blanc devant les rideaux dorés" fill sizes="(min-width: 900px) 22vw, 50vw" />
            </div>
          </div>
        </div>
        <div className={`marquee ${s.marquee}`} aria-hidden="true">
          <div className="marquee-track">
            {[...dishes, ...dishes].map((d, i) => (
              <span key={i}>
                {d}
                <i />
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="ink" id="tourisme">
        <div className={`narrow center ${s.tourHead}`}>
          <h2 className="display" data-split>
            Le Bénin commence <em>à notre porte</em>
          </h2>
          <p className="lede muted" data-reveal>
            Cotonou, Ouidah, Ganvié, Porto-Novo, Agoualand : nos guides vous emmènent à la journée, transport compris. Suivez la route.
          </p>
          <Link href="/tourisme" className="more" data-reveal>
            Réserver un circuit <span className="arrow" aria-hidden="true">→</span>
          </Link>
        </div>
        <RouteMap stops={tours.map(({ slug, name, region, price, image, summary, highlights }) => ({ slug, name, region, price, image, summary, highlights }))} />
      </section>

      <section className={`white section ${s.events}`}>
        <div className={`wrap ${s.eventsGrid}`}>
          <div>
            <h2 className="display" data-split>
              Vos grands jours, <em>chez nous</em>
            </h2>
            <p className="lede muted" data-reveal style={{ marginTop: 28 }}>
              La Salle Prestige et la Salle Royale se configurent en banquet, en théâtre ou en réunion. Le restaurant assure le service sur place.
            </p>
            <ul className={s.eventList} data-reveal-group>
              {events.map((e) => (
                <li key={e}>
                  <Link href={`/salles?evenement=${encodeURIComponent(e)}#devis`}>
                    {e} <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.eventsImgs}>
            <div className={`frame ${s.evA}`} data-clip>
              <Image src="/images/salle-prestige.jpg" alt="Salle Prestige dressée pour un banquet" fill sizes="(min-width: 900px) 40vw, 100vw" />
            </div>
            <div className={`frame ${s.evB}`} data-reveal data-y="100">
              <Image src="/images/event-prestige.jpg" alt="Salle Royale en configuration séminaire" fill sizes="(min-width: 900px) 20vw, 50vw" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
