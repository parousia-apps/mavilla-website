import Image from "next/image";
import Link from "next/link";
import BookingBar from "@/components/BookingBar";
import HeroSlides from "@/components/HeroSlides";
import RouteMap from "@/components/RouteMap";
import { getRooms, getTours } from "@/lib/data";
import { fcfa, hotel } from "@/lib/hotel";
import { href } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { alternates, hotelSchema } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import type { Metadata } from "next";
import s from "./home.module.css";

export const dynamic = "force-dynamic";

const T = {
  fr: {
    slides: [
      { src: "/images/restaurant-6.jpg", alt: "La salle à manger, ses colonnes en mosaïque et ses rideaux dorés", caption: "La salle à manger" },
      { src: "/images/tourisme.webp", alt: "Les maisons sur pilotis de Ganvié au crépuscule", caption: "Ganvié, à une heure de l’hôtel" },
      { src: "/images/ch3.jpg", alt: "La chambre Triple Deluxe et son mur émeraude", caption: "La chambre Deluxe" },
      { src: "/images/salle-prestige.jpg", alt: "La Salle Prestige dressée pour un banquet", caption: "La Salle Prestige" },
    ],
    dishes: ["Amiwo au poulet", "Ablo et poisson frit", "Pâte de maïs, sauce gombo", "Atassi", "Poisson braisé et aloko", "Igname pilée, sauce arachide", "Télibo", "Ananas pain de sucre"],
    events: [["Mariages", "Mariages"], ["Séminaires", "Séminaires"], ["Conférences", "Conférences"], ["Anniversaires", "Anniversaires"], ["Formations", "Formations"], ["Réceptions", "Réceptions"]],
    hero: <>L’hospitalité béninoise, <em>au cœur de Cotonou</em></>,
    hallAlt: "La réception de l’hôtel et son comptoir de marbre gravé du losange Mavilla",
    welcome: <>Bienvenue <em>à Mavilla</em></>,
    welcome1: "Une maison à taille humaine, à Akpakpa, au cœur de Cotonou. Ici, on vous accueille par votre nom, on vous conseille un maquis pour le soir, et on vous réveille à l’heure pour partir à Ganvié.",
    welcome2: "Quatre étages desservis par ascenseur, un restaurant climatisé, six espaces de réception et, tout en haut, un bar sur le rooftop ouvert de 18 h à 23 h. Le petit-déjeuner est compris, le parking et la navette aéroport sont gratuits.",
    enter: "Entrer dans l’hôtel",
    facadeAlt: "La façade de l’Hôtel Mavilla, rue 1458",
    floors: "étages desservis par ascenseur, avec un bar sur le rooftop",
    tours: "circuits guidés au départ de l’hôtel",
    discount: `−${hotel.longStayDiscount} %`,
    from: `dès ${hotel.longStayNights} nuits`,
    rating: String(hotel.rating).replace(".", ","),
    ratingLabel: "sur 10, la note des voyageurs",
    roomsTitle: <>Nos chambres, <em>à votre rythme</em></>,
    roomsText: "Toutes accueillent jusqu’à trois personnes, toutes sont climatisées, et le petit-déjeuner est offert chaque matin de 7 h à 11 h. À partir de",
    perNight: "la nuit",
    compare: "Comparer les chambres",
    roomAlt: (n: string) => `Chambre ${n}`,
    lounge: "Le salon de l’hôtel et ses canapés orange",
    visitTitle: <>Visitez l’hôtel <em>avant d’arriver</em></>,
    visitText: "De la rue à votre chambre : passez les portes, regardez autour de vous, arrêtez-vous sur les détails.",
    visitGo: "Commencer la visite",
    restoTitle: <>La cuisine du Bénin, <em>servie à table</em></>,
    restoText: "Rideaux dorés, colonnes en mosaïque et sol de marbre sombre. On y sert le petit-déjeuner chaque matin, puis les recettes béninoises, africaines et européennes, à table, en chambre ou à emporter.",
    menu: "Voir la carte",
    resto1: "La salle du restaurant, ses colonnes et ses tables dressées",
    resto2: "Une table ronde nappée de blanc devant les rideaux dorés",
    beninTitle: <>Le Bénin commence <em>à notre porte</em></>,
    beninText: "Cotonou, Ouidah, Ganvié, Porto-Novo, Agoualand : nos guides vous emmènent à la journée, transport compris. Suivez la route.",
    bookTour: "Réserver un circuit",
    eventsTitle: <>Vos grands jours, <em>chez nous</em></>,
    eventsText: "Six espaces, de la Salle Prestige au Rooftop, pour vos mariages, séminaires et réceptions. Le restaurant assure le service sur place.",
    ev1: "Salle Prestige dressée pour un banquet",
    ev2: "Salle Royale en configuration séminaire",
  },
  en: {
    slides: [
      { src: "/images/restaurant-6.jpg", alt: "The dining room, with its mosaic columns and golden curtains", caption: "The dining room" },
      { src: "/images/tourisme.webp", alt: "Ganvié’s stilt houses at dusk", caption: "Ganvié, an hour from the hotel" },
      { src: "/images/ch3.jpg", alt: "The Triple Deluxe room and its emerald wall", caption: "The Deluxe room" },
      { src: "/images/salle-prestige.jpg", alt: "The Salle Prestige set for a banquet", caption: "The Salle Prestige" },
    ],
    dishes: ["Chicken amiwo", "Ablo and fried fish", "Corn paste, okra sauce", "Atassi", "Grilled fish and aloko", "Pounded yam, peanut sauce", "Télibo", "Sugarloaf pineapple"],
    events: [["Weddings", "Mariages"], ["Seminars", "Séminaires"], ["Conferences", "Conférences"], ["Birthdays", "Anniversaires"], ["Training days", "Formations"], ["Receptions", "Réceptions"]],
    hero: <>Beninese hospitality, <em>in the heart of Cotonou</em></>,
    hallAlt: "The hotel reception and its marble counter engraved with the Mavilla diamond",
    welcome: <>Welcome <em>to Mavilla</em></>,
    welcome1: "A small, personal hotel in Akpakpa, in the heart of Cotonou. Here we greet you by name, suggest a maquis for the evening and wake you in time to leave for Ganvié.",
    welcome2: "Four floors served by a lift, an air-conditioned restaurant, six event spaces and, right at the top, a rooftop bar open from 6 to 11 pm. Breakfast is included, parking and the airport shuttle are free.",
    enter: "Step inside the hotel",
    facadeAlt: "The front of Hôtel Mavilla, rue 1458",
    floors: "floors served by a lift, with a rooftop bar",
    tours: "guided tours leaving from the hotel",
    discount: `${hotel.longStayDiscount}% off`,
    from: `from ${hotel.longStayNights} nights`,
    rating: String(hotel.rating),
    ratingLabel: "out of 10, our guests’ rating",
    roomsTitle: <>Our rooms, <em>at your own pace</em></>,
    roomsText: "Every room sleeps up to three, every room is air-conditioned, and breakfast is free every morning from 7 to 11 am. From",
    perNight: "per night",
    compare: "Compare the rooms",
    roomAlt: (n: string) => `${n} room`,
    lounge: "The hotel lounge and its orange sofas",
    visitTitle: <>Tour the hotel <em>before you arrive</em></>,
    visitText: "From the street to your room: walk through the doors, look around, stop on the details.",
    visitGo: "Start the tour",
    restoTitle: <>The food of Benin, <em>served at the table</em></>,
    restoText: "Golden curtains, mosaic columns and a dark marble floor. Breakfast is served here every morning, then Beninese, African and European dishes, at the table, in your room or to take away.",
    menu: "See the menu",
    resto1: "The restaurant, its columns and its laid tables",
    resto2: "A round table in white linen in front of the golden curtains",
    beninTitle: <>Benin starts <em>at our door</em></>,
    beninText: "Cotonou, Ouidah, Ganvié, Porto-Novo, Agoualand: our guides take you out for the day, transport included. Follow the route.",
    bookTour: "Book a tour",
    eventsTitle: <>Your big days, <em>with us</em></>,
    eventsText: "Six spaces, from the Salle Prestige to the Rooftop, for your weddings, seminars and receptions. The restaurant caters on site.",
    ev1: "The Salle Prestige set for a banquet",
    ev2: "The Salle Royale set up for a seminar",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  return {
    title: { absolute: lang === "en" ? "Hôtel Mavilla Cotonou, hotel in Akpakpa with breakfast" : "Hôtel Mavilla Cotonou, hôtel à Akpakpa avec petit-déjeuner" },
    alternates: alternates(lang, "/"),
  };
}

export default async function Home() {
  const lang = await getLang();
  const t = T[lang];
  const [rooms, tours] = await Promise.all([getRooms(false, lang), getTours(false, lang)]);
  const from = Math.min(...rooms.map((r) => r.price));

  return (
    <>
      <JsonLd data={hotelSchema(lang)} />
      <section className={`ink ${s.hero}`}>
        <HeroSlides slides={t.slides} />
        <div className={`wrap ${s.heroText}`}>
          <h1 className={s.heroTitle} data-split="now" data-delay="0.2">
            {t.hero}
          </h1>
        </div>
        <div className={`wrap ${s.heroBar}`} data-reveal data-delay="1.1" data-y="24">
          <BookingBar lang={lang} />
        </div>
      </section>

      <section className={`white section ${s.welcome}`}>
        <div className={`wrap ${s.welcomeGrid}`}>
          <div className={`frame ${s.wBig}`} data-clip>
            <Image src="/images/hall.webp" alt={t.hallAlt} fill sizes="(min-width: 900px) 40vw, 100vw" />
          </div>
          <div className={s.wText}>
            <h2 className="display" data-split>
              {t.welcome}
            </h2>
            <p className="lede" data-reveal>
              {t.welcome1}
            </p>
            <p className="muted" data-reveal>
              {t.welcome2}
            </p>
            <Link href={href(lang, "/visite")} className="more" data-reveal>
              {t.enter} <span className="arrow" aria-hidden="true">→</span>
            </Link>
          </div>
          <div className={`frame ${s.wSmall}`} data-reveal data-y="120">
            <Image src="/images/facade-hotel.webp" alt={t.facadeAlt} fill sizes="(min-width: 900px) 22vw, 60vw" />
          </div>
        </div>
        <dl className={`wrap ${s.figures}`} data-reveal-group>
          <div>
            <dd className="num" data-count="4">4</dd>
            <dt>{t.floors}</dt>
          </div>
          <div>
            <dd className="num" data-count={tours.length}>{tours.length}</dd>
            <dt>{t.tours}</dt>
          </div>
          <div>
            <dd className="num" data-count={hotel.longStayDiscount} data-prefix={lang === "en" ? "" : "−"} data-suffix={lang === "en" ? "% off" : " %"}>{t.discount}</dd>
            <dt>{t.from}</dt>
          </div>
          <div>
            <dd className="num">{t.rating}</dd>
            <dt>{t.ratingLabel}</dt>
          </div>
        </dl>
      </section>

      <div>
        <section className={`ink ${s.rooms}`} data-hscroll>
          <div className={s.roomsTrack} data-hscroll-track>
            <div className={s.roomsIntro}>
              <h2 className="display" data-split>
                {t.roomsTitle}
              </h2>
              <p className="lede muted" data-reveal>
                {t.roomsText} <span className="num">{fcfa(from)}</span> {t.perNight}.
              </p>
              <Link href={href(lang, "/chambres")} className="more" data-reveal>
                {t.compare} <span className="arrow" aria-hidden="true">→</span>
              </Link>
            </div>
            {rooms.map((r, i) => (
              <Link key={r.id} href={href(lang, `/chambres/${r.slug}`)} className={s.roomCard} data-tall={i % 2 === 0}>
                <div className={`frame ${s.roomImg}`}>
                  <Image src={r.image} alt={t.roomAlt(r.name)} fill sizes="(min-width: 900px) 30vw, 85vw" />
                </div>
                <div className={s.roomMeta}>
                  <h3 className="h3">{r.name}</h3>
                  <p className="muted">{r.tagline}</p>
                  <p className={s.roomPrice}>
                    <span className="num">{fcfa(r.price)}</span> <span className="muted">{t.perNight}</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <section className={`ink-2 ${s.tour}`}>
        <div className={s.tourImg} data-clip>
          <Image src="/images/hall-1.webp" alt={t.lounge} fill sizes="100vw" />
        </div>
        <div className={`narrow center ${s.tourText}`}>
          <h2 className="display" data-split>
            {t.visitTitle}
          </h2>
          <p className="lede" data-reveal>
            {t.visitText}
          </p>
          <Link href={href(lang, "/visite")} className="btn btn-light" data-reveal>
            {t.visitGo} <span className="arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section className={`paper section ${s.resto}`}>
        <div className={`wrap ${s.restoGrid}`}>
          <div className={s.restoText}>
            <h2 className="display" data-split>
              {t.restoTitle}
            </h2>
            <p className="lede" data-reveal>
              {t.restoText}
            </p>
            <Link href={href(lang, "/restaurant")} className="more" data-reveal>
              {t.menu} <span className="arrow" aria-hidden="true">→</span>
            </Link>
          </div>
          <div className={s.restoImgs}>
            <div className={`frame ${s.rBig}`} data-clip>
              <Image src="/images/restaurant-5.jpg" alt={t.resto1} fill sizes="(min-width: 900px) 50vw, 100vw" />
            </div>
            <div className={`frame ${s.rSmall}`} data-reveal data-y="100">
              <Image src="/images/restaurant-1.jpg" alt={t.resto2} fill sizes="(min-width: 900px) 22vw, 50vw" />
            </div>
          </div>
        </div>
        <div className={`marquee ${s.marquee}`} aria-hidden="true">
          <div className="marquee-track">
            {[...t.dishes, ...t.dishes].map((d, i) => (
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
            {t.beninTitle}
          </h2>
          <p className="lede muted" data-reveal>
            {t.beninText}
          </p>
          <Link href={href(lang, "/tourisme")} className="more" data-reveal>
            {t.bookTour} <span className="arrow" aria-hidden="true">→</span>
          </Link>
        </div>
        <RouteMap stops={tours.map(({ slug, name, region, price, image, summary, highlights }) => ({ slug, name, region, price, image, summary, highlights }))} />
      </section>

      <section className={`white section ${s.events}`}>
        <div className={`wrap ${s.eventsGrid}`}>
          <div>
            <h2 className="display" data-split>
              {t.eventsTitle}
            </h2>
            <p className="lede muted" data-reveal style={{ marginTop: 28 }}>
              {t.eventsText}
            </p>
            <ul className={s.eventList} data-reveal-group>
              {t.events.map(([label, value]) => (
                <li key={value}>
                  <Link href={href(lang, `/salles?evenement=${encodeURIComponent(value)}#devis`)}>
                    {label} <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.eventsImgs}>
            <div className={`frame ${s.evA}`} data-clip>
              <Image src="/images/salle-prestige.jpg" alt={t.ev1} fill sizes="(min-width: 900px) 40vw, 100vw" />
            </div>
            <div className={`frame ${s.evB}`} data-reveal data-y="100">
              <Image src="/images/event-prestige.jpg" alt={t.ev2} fill sizes="(min-width: 900px) 20vw, 50vw" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
