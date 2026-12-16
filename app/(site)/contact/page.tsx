import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import MessageForm from "@/components/MessageForm";
import { hotel, telHref } from "@/lib/hotel";
import s from "../pages.module.css";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contacter l’Hôtel Mavilla à Akpakpa, Cotonou : téléphone, WhatsApp, e-mail et formulaire.",
};

type Props = { searchParams: Promise<{ sujet?: string }> };

export default async function Contact({ searchParams }: Props) {
  const sujet = (await searchParams).sujet;
  return (
    <>
      <PageHero
        crumb="Contact"
        image="/images/hall-1.webp"
        alt="Salon de la réception, fauteuils orange"
        title={<>Écrivez-nous, <em>on vous répond</em></>}
        lede="Une question sur une chambre, un circuit ou une réception ? Le plus rapide reste WhatsApp, mais le formulaire arrive aussi directement à la réception."
      />
      <section className="paper section">
        <div className={`wrap ${s.formGrid}`}>
          <div>
            <h2 className="h2" data-split>Nous trouver</h2>
            <p className="lede" style={{ marginTop: 16 }} data-reveal>{hotel.address}</p>
            <p className="muted" style={{ marginTop: 8 }} data-reveal>{hotel.addressDetail}. Code : {hotel.plusCode}.</p>
            <a className="link" href={hotel.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: 16 }}>
              Ouvrir dans Google Maps
            </a>
            <div className={s.contactList} data-reveal-group>
              <div>
                <h2>Téléphone</h2>
                {hotel.phones.map((p) => (
                  <div key={p}><a className="num" href={telHref(p)}>{p}</a></div>
                ))}
              </div>
              <div>
                <h2>WhatsApp</h2>
                <a href={`https://wa.me/${hotel.whatsapp}`} target="_blank" rel="noopener noreferrer">Démarrer une conversation</a>
              </div>
              <div>
                <h2>E-mail</h2>
                <a href={`mailto:${hotel.email}`}>{hotel.email}</a>
              </div>
            </div>
          </div>
          <MessageForm kind="contact" defaultSubject={sujet} />
        </div>
      </section>
      <section className="ink" aria-label="Carte">
        <iframe
          title="Plan d’accès à l’Hôtel Mavilla"
          src="https://www.google.com/maps?q=HOTEL+MAVILLA+Cotonou+9FG3%2B8CR&output=embed"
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
