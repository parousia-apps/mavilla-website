import type { Metadata } from "next";
import { hotel, telHref } from "@/lib/hotel";
import { getLang } from "@/lib/lang";
import { alternates } from "@/lib/seo";
import s from "./legal.module.css";

const T = {
  fr: {
    title: "Mentions légales",
    description: "Éditeur, hébergeur et données personnelles du site de l’Hôtel Mavilla Cotonou.",
    publisher: "Éditeur du site",
    host: "Hébergement",
    hostAddress: "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis",
    data: "Vos données",
    data1: "Les informations que vous saisissez dans les formulaires de réservation, de contact et de devis (nom, téléphone, e-mail, dates, message) servent uniquement à traiter votre demande et à préparer votre séjour. Elles ne sont ni vendues ni transmises à des tiers.",
    data2: "Pour consulter, corriger ou supprimer ces informations, écrivez à",
  },
  en: {
    title: "Legal notice",
    description: "Publisher, host and personal data of the Hôtel Mavilla Cotonou website.",
    publisher: "Publisher",
    host: "Hosting",
    hostAddress: "Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, United States",
    data: "Your data",
    data1: "The information you enter in the booking, contact and quote forms (name, phone, email, dates, message) is used only to handle your request and prepare your stay. It is never sold or passed on to third parties.",
    data2: "To see, correct or delete this information, write to",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = T[lang];
  return { title: t.title, description: t.description, alternates: alternates(lang, "/mentions-legales") };
}

export default async function MentionsLegales() {
  const lang = await getLang();
  const t = T[lang];
  return (
    <section className={`white ${s.page}`}>
      <div className="narrow">
        <h1 className={s.title}>{t.title}</h1>

        <h2 className={s.h2}>{t.publisher}</h2>
        <p>{hotel.fullName}</p>
        <p>{lang === "en" ? hotel.address.replace("Bénin", "Benin") : hotel.address}</p>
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

        <h2 className={s.h2}>{t.host}</h2>
        <p>{t.hostAddress}</p>
        <p>
          <a className="link" href="https://vercel.com" target="_blank" rel="noopener noreferrer">vercel.com</a>
        </p>

        <h2 className={s.h2}>{t.data}</h2>
        <p>{t.data1}</p>
        <p>
          {t.data2} <a className="link" href={`mailto:${hotel.email}`}>{hotel.email}</a>.
        </p>
      </div>
    </section>
  );
}
