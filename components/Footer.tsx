import Link from "next/link";
import { hotel, nav, telHref } from "@/lib/hotel";
import { href } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import LogoMark from "./LogoMark";

const T = {
  fr: {
    bye: <>À bientôt <em>à Akpakpa</em>.</>,
    book: "Réserver une chambre",
    find: "Nous trouver",
    route: "Ouvrir l’itinéraire",
    reach: "Nous joindre",
    hotel: "L’hôtel",
    bookShort: "Réserver",
    good: "Bon à savoir",
    facts: [
      `Arrivée dès ${hotel.checkIn}, départ avant ${hotel.checkOut}`,
      "Petit-déjeuner offert de 7 h à 11 h",
      "Restaurant ouvert de 7 h à 23 h",
      "Parking et navette aéroport gratuits",
      "Bar sur le rooftop de 18 h à 23 h, ascenseur",
      `−${hotel.longStayDiscount} % dès ${hotel.longStayNights} nuits`,
    ],
    legal: "Mentions légales",
  },
  en: {
    bye: <>See you soon <em>in Akpakpa</em>.</>,
    book: "Book a room",
    find: "Find us",
    route: "Get directions",
    reach: "Get in touch",
    hotel: "The hotel",
    bookShort: "Book",
    good: "Good to know",
    facts: [
      "Check-in from 1 pm, check-out by noon",
      "Free breakfast from 7 to 11 am",
      "Restaurant open from 7 am to 11 pm",
      "Free parking and airport shuttle",
      "Rooftop bar from 6 to 11 pm, lift",
      `${hotel.longStayDiscount}% off from ${hotel.longStayNights} nights`,
    ],
    legal: "Legal notice",
  },
};

export default async function Footer() {
  const lang = await getLang();
  const t = T[lang];
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <LogoMark title="Hôtel Mavilla" />
          <p data-split>{t.bye}</p>
          <Link href={href(lang, "/reserver")} className="btn btn-light" style={{ marginTop: 8 }}>
            {t.book}
          </Link>
        </div>
        <div className="footer-grid">
          <div>
            <h3>{t.find}</h3>
            <p>{lang === "en" ? hotel.address.replace("Bénin", "Benin") : hotel.address}</p>
            <p className="muted" style={{ marginTop: 8 }}>{lang === "en" ? hotel.addressDetailEn : hotel.addressDetail}</p>
            <a className="more" href={hotel.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ marginTop: 12 }}>
              {t.route}
            </a>
          </div>
          <div>
            <h3>{t.reach}</h3>
            <ul>
              {hotel.phones.map((p) => (
                <li key={p}><a href={telHref(p)}>{p}</a></li>
              ))}
              <li><a href={`https://wa.me/${hotel.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
              <li><a href={`mailto:${hotel.email}`}>{hotel.email}</a></li>
              {hotel.socials.map((s) => (
                <li key={s.name}><a href={s.url} target="_blank" rel="noopener noreferrer me">{s.name}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h3>{t.hotel}</h3>
            <ul>
              {nav.map((n) => (
                <li key={n.href}><Link href={href(lang, n.href)}>{n[lang]}</Link></li>
              ))}
              <li><Link href={href(lang, "/reserver")}>{t.bookShort}</Link></li>
            </ul>
          </div>
          <div>
            <h3>{t.good}</h3>
            <ul className="muted">
              {t.facts.map((f) => <li key={f}>{f}</li>)}
            </ul>
          </div>
        </div>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} {hotel.fullName}</span>
          <Link href={href(lang, "/mentions-legales")}>{t.legal}</Link>
        </div>
      </div>
    </footer>
  );
}
