import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import MessageForm from "@/components/MessageForm";
import { hotel, telHref } from "@/lib/hotel";
import { getLang } from "@/lib/lang";
import s from "../pages.module.css";

const T = {
  fr: {
    description: "Contacter l’Hôtel Mavilla à Akpakpa, Cotonou : téléphone, WhatsApp, e-mail et formulaire.",
    heroAlt: "Salon de la réception, fauteuils orange",
    hero: <>Écrivez-nous, <em>on vous répond</em></>,
    lede: "Une question sur une chambre, un circuit ou une réception ? Le plus rapide reste WhatsApp, mais le formulaire arrive aussi directement à la réception.",
    find: "Nous trouver",
    address: hotel.address,
    detail: `${hotel.addressDetail}. Code : ${hotel.plusCode}.`,
    maps: "Ouvrir dans Google Maps",
    phone: "Téléphone",
    chat: "Démarrer une conversation",
    email: "E-mail",
    map: "Carte",
    mapTitle: "Plan d’accès à l’Hôtel Mavilla",
  },
  en: {
    description: "Contact Hôtel Mavilla in Akpakpa, Cotonou: phone, WhatsApp, email and contact form.",
    heroAlt: "The reception lounge and its orange armchairs",
    hero: <>Write to us, <em>we will reply</em></>,
    lede: "A question about a room, a tour or a reception? WhatsApp is the quickest, but the form also goes straight to the front desk.",
    find: "Find us",
    address: hotel.address.replace("Bénin", "Benin"),
    detail: `${hotel.addressDetailEn}. Plus code: ${hotel.plusCode}.`,
    maps: "Open in Google Maps",
    phone: "Phone",
    chat: "Start a conversation",
    email: "Email",
    map: "Map",
    mapTitle: "How to find Hôtel Mavilla",
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const t = T[await getLang()];
  return { title: "Contact", description: t.description };
}

type Props = { searchParams: Promise<{ sujet?: string }> };

export default async function Contact({ searchParams }: Props) {
  const lang = await getLang();
  const t = T[lang];
  const sujet = (await searchParams).sujet;
  return (
    <>
      <PageHero crumb="Contact" image="/images/hall-1.webp" alt={t.heroAlt} title={t.hero} lede={t.lede} />
      <section className="paper section">
        <div className={`wrap ${s.formGrid}`}>
          <div>
            <h2 className="h2" data-split>{t.find}</h2>
            <p className="lede" style={{ marginTop: 16 }} data-reveal>{t.address}</p>
            <p className="muted" style={{ marginTop: 8 }} data-reveal>{t.detail}</p>
            <a className="link" href={hotel.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: 16 }}>
              {t.maps}
            </a>
            <div className={s.contactList} data-reveal-group>
              <div>
                <h2>{t.phone}</h2>
                {hotel.phones.map((p) => (
                  <div key={p}><a className="num" href={telHref(p)}>{p}</a></div>
                ))}
              </div>
              <div>
                <h2>WhatsApp</h2>
                <a href={`https://wa.me/${hotel.whatsapp}`} target="_blank" rel="noopener noreferrer">{t.chat}</a>
              </div>
              <div>
                <h2>{t.email}</h2>
                <a href={`mailto:${hotel.email}`}>{hotel.email}</a>
              </div>
            </div>
          </div>
          <MessageForm kind="contact" defaultSubject={sujet} />
        </div>
      </section>
      <section className="ink" aria-label={t.map}>
        <iframe
          title={t.mapTitle}
          src={`https://www.google.com/maps?q=HOTEL+MAVILLA+Cotonou+9FG3%2B8CR&output=embed&hl=${lang}`}
          width="100%"
          height="460"
          style={{ border: 0, display: "block", filter: "grayscale(0.4)" }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </section>
    </>
  );
}
