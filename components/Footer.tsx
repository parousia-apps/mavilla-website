import Link from "next/link";
import { hotel, nav, telHref } from "@/lib/hotel";
import LogoMark from "./LogoMark";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <LogoMark title="Hôtel Mavilla" />
          <p data-split>
            À bientôt <em>à Akpakpa</em>.
          </p>
          <Link href="/reserver" className="btn btn-light" style={{ marginTop: 8 }}>
            Réserver une chambre
          </Link>
        </div>
        <div className="footer-grid">
          <div>
            <h3>Nous trouver</h3>
            <p>{hotel.address}</p>
            <p className="muted" style={{ marginTop: 8 }}>{hotel.addressDetail}</p>
            <a className="more" href={hotel.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ marginTop: 12 }}>
              Ouvrir l’itinéraire
            </a>
          </div>
          <div>
            <h3>Nous joindre</h3>
            <ul>
              {hotel.phones.map((p) => (
                <li key={p}><a href={telHref(p)}>{p}</a></li>
              ))}
              <li><a href={`https://wa.me/${hotel.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
              <li><a href={`mailto:${hotel.email}`}>{hotel.email}</a></li>
            </ul>
          </div>
          <div>
            <h3>L’hôtel</h3>
            <ul>
              {nav.map((n) => (
                <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
              ))}
              <li><Link href="/reserver">Réserver</Link></li>
            </ul>
          </div>
          <div>
            <h3>Bon à savoir</h3>
            <ul className="muted">
              <li>Arrivée dès {hotel.checkIn}, départ avant {hotel.checkOut}</li>
              <li>Petit-déjeuner offert de 7 h à 10 h</li>
              <li>Restaurant ouvert de 7 h à 23 h</li>
              <li>Parking et navette aéroport gratuits</li>
              <li>Bar sur le rooftop, ascenseur</li>
              <li>−{hotel.longStayDiscount} % dès {hotel.longStayNights} nuits</li>
            </ul>
          </div>
        </div>
        <div className="footer-base">
          <span>© {new Date().getFullYear()} {hotel.fullName}</span>
          <Link href="/mentions-legales">Mentions légales</Link>
        </div>
      </div>
    </footer>
  );
}
