import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import MessageForm from "@/components/MessageForm";
import { hotel, telHref } from "@/lib/hotel";
import { getLang } from "@/lib/lang";
import JsonLd from "@/components/JsonLd";
import { hotelSchema } from "@/lib/seo";
import { alternates } from "@/lib/seo";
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
    socials: "Suivez-nous",
    map: "Carte",
    mapTitle: "Plan d’accès à l’Hôtel Mavilla",
    faqTitle: <>Questions <em>fréquentes</em></>,
    faqName: "Questions fréquentes",
    faq: [
      ["À quelle heure peut-on arriver et partir ?", `Les chambres sont prêtes dès ${hotel.checkIn}. Le départ se fait avant ${hotel.checkOut}.`],
      ["Le petit-déjeuner est-il compris ?", `Oui, il est compris dans le prix de toutes les chambres et servi de 7 h à 11 h.`],
      ["Y a-t-il une navette depuis l’aéroport de Cotonou ?", "Oui, la navette aéroport est gratuite pour nos clients. Donnez-nous l’heure de votre vol à la réservation ou par WhatsApp."],
      ["Peut-on se garer à l’hôtel ?", "Oui, le parking est gratuit pour les clients."],
      ["Comment se fait le paiement ?", "Vous réservez en ligne sans payer : le règlement se fait sur place, à l’hôtel."],
      ["Y a-t-il une réduction pour un long séjour ?", `Oui, ${hotel.longStayDiscount} % de réduction dès ${hotel.longStayNights} nuits, appliqués automatiquement.`],
      ["Combien de personnes par chambre ?", "Toutes nos chambres sont des triples : jusqu’à trois personnes, de 30 000 à 60 000 FCFA la nuit."],
      ["Quels sont les horaires du restaurant et du bar ?", "Le restaurant vous accueille de 7 h à 23 h, en salle, en chambre ou à emporter. Le bar sur le rooftop est ouvert de 18 h à 23 h."],
      ["Peut-on louer une salle pour un événement ?", "Oui, six espaces de 50 000 à 350 000 FCFA : Prestige, Amazone, Royale, Vision, Rooftop et ABS. La formule exacte est confirmée sur devis."],
      ["Organisez-vous des excursions ?", `Oui, des circuits guidés à la journée vers Cotonou, Ouidah, Ganvié, Porto-Novo et Agoualand, transport compris, avec ${hotel.packageDiscount} % de réduction en combinant plusieurs étapes.`],
    ],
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
    socials: "Follow us",
    map: "Map",
    mapTitle: "How to find Hôtel Mavilla",
    faqTitle: <>Frequently <em>asked</em></>,
    faqName: "Frequently asked questions",
    faq: [
      ["What are the check-in and check-out times?", "Rooms are ready from 1 pm. Check-out is by noon."],
      ["Is breakfast included?", "Yes, breakfast is included with every room and served from 7 to 11 am."],
      ["Is there a shuttle from Cotonou airport?", "Yes, the airport shuttle is free for our guests. Send us your flight time when you book or on WhatsApp."],
      ["Is there parking at the hotel?", "Yes, parking is free for guests."],
      ["How do I pay?", "You book online without paying: payment is made on site, at the hotel."],
      ["Is there a discount for long stays?", `Yes, ${hotel.longStayDiscount}% off from ${hotel.longStayNights} nights, applied automatically.`],
      ["How many people per room?", "All our rooms are triples: up to three guests, from 30,000 to 60,000 FCFA a night."],
      ["What are the restaurant and bar opening hours?", "The restaurant is open from 7 am to 11 pm, in the dining room, in your room or to take away. The rooftop bar is open from 6 to 11 pm."],
      ["Can I hire a venue for an event?", "Yes, six spaces from 50,000 to 350,000 FCFA: Prestige, Amazone, Royale, Vision, Rooftop and ABS. The exact package is confirmed in a quote."],
      ["Do you organise excursions?", `Yes, guided day tours to Cotonou, Ouidah, Ganvié, Porto-Novo and Agoualand, transport included, with ${hotel.packageDiscount}% off when you combine several stops.`],
    ],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = T[lang];
  return { title: lang === "en" ? "Contact and directions, Akpakpa" : "Contact et accès à l’hôtel, Akpakpa", description: t.description, alternates: alternates(lang, "/contact") };
}

type Props = { searchParams: Promise<{ sujet?: string }> };

export default async function Contact({ searchParams }: Props) {
  const lang = await getLang();
  const t = T[lang];
  const sujet = (await searchParams).sujet;
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    name: t.faqName,
    mainEntity: t.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <>
      <JsonLd data={[hotelSchema(lang), faq]} />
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
              <div>
                <h2>{t.socials}</h2>
                <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                  {hotel.socials.map((s) => (
                    <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer me">{s.name}</a>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <MessageForm kind="contact" defaultSubject={sujet} />
        </div>
      </section>
      <section className="paper section" aria-labelledby="faq">
        <div className="wrap">
          <h2 id="faq" className="h2" data-split>{t.faqTitle}</h2>
          <div className={s.faq} data-reveal-group>
            {t.faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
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
