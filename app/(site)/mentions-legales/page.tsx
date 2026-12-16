import type { Metadata } from "next";
import { hotel, telHref } from "@/lib/hotel";
import s from "./legal.module.css";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Éditeur, hébergeur et données personnelles du site de l’Hôtel Mavilla Cotonou.",
};

export default function MentionsLegales() {
  return (
    <section className={`white ${s.page}`}>
      <div className="narrow">
        <h1 className={s.title}>Mentions légales</h1>

        <h2 className={s.h2}>Éditeur du site</h2>
        <p>{hotel.fullName}</p>
        <p>{hotel.address}</p>
        <p>
          {hotel.phones.map((p, i) => (
            <span key={p}>
              {i > 0 && ", "}
              <a className="link" href={telHref(p)}>{p}</a>
            </span>
          ))}
        </p>
        <p>
          <a className="link" href={`mailto:${hotel.email}`}>{hotel.email}</a>
        </p>

        <h2 className={s.h2}>Hébergement</h2>
        <p>Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis</p>
        <p>
          <a className="link" href="https://vercel.com" target="_blank" rel="noopener noreferrer">vercel.com</a>
        </p>

        <h2 className={s.h2}>Vos données</h2>
        <p>
          Les informations que vous saisissez dans les formulaires de réservation, de contact et de devis (nom, téléphone, e-mail, dates, message)
          servent uniquement à traiter votre demande et à préparer votre séjour. Elles ne sont ni vendues ni transmises à des tiers.
        </p>
        <p>
          Pour consulter, corriger ou supprimer ces informations, écrivez à <a className="link" href={`mailto:${hotel.email}`}>{hotel.email}</a>.
        </p>
      </div>
    </section>
  );
}
