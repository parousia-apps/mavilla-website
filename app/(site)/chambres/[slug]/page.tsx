import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRoom, getRooms } from "@/lib/data";
import { fcfa, hotel } from "@/lib/hotel";
import s from "../../pages.module.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = await getRoom((await params).slug);
  if (!room) return {};
  return { title: room.name, description: room.description, openGraph: { images: [room.image] } };
}

export default async function RoomPage({ params }: Props) {
  const { slug } = await params;
  const [room, rooms] = await Promise.all([getRoom(slug), getRooms()]);
  if (!room) notFound();
  const others = rooms.filter((r) => r.id !== room.id);

  return (
    <>
      <section className="paper" style={{ paddingTop: 140 }}>
        <div className="wrap">
          <nav className="crumbs" aria-label="Fil d’Ariane" style={{ color: "var(--text-muted)" }}>
            <Link href="/">Accueil</Link>
            <span aria-hidden="true">/</span>
            <Link href="/chambres">Chambres</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{room.name}</span>
          </nav>
          <div className={s.detail} style={{ paddingBottom: 120 }}>
            <div className={`arch-img ${s.detailImg}`} data-reveal data-y="60">
              <Image src={room.image} alt={`Chambre ${room.name}`} fill priority sizes="(min-width: 900px) 50vw, 100vw" />
            </div>
            <div style={{ display: "grid", gap: 24 }}>
              <h1 className="display" style={{ fontSize: "var(--t-hero)", lineHeight: 0.95 }} data-split="now">
                {room.name.replace("Triple ", "")}
              </h1>
              <p className="lede" data-reveal>{room.tagline}. {room.description}</p>
              <ul className={s.amenities} data-reveal>
                {room.amenities.map((a) => <li key={a}>{a}</li>)}
              </ul>
              <div className={s.sideCard} data-reveal>
                <p>
                  <span className={`num ${s.bigPrice}`}>{fcfa(room.price)}</span>
                  <span className="muted"> la nuit</span>
                </p>
                <dl>
                  <dt>Capacité</dt><dd>{room.capacity} personnes</dd>
                  <dt>Petit-déjeuner</dt><dd>Inclus, {hotel.breakfast}</dd>
                  <dt>Arrivée</dt><dd>Dès {hotel.checkIn}</dd>
                  <dt>Départ</dt><dd>Avant {hotel.checkOut}</dd>
                  <dt>Long séjour</dt><dd>−{hotel.longStayDiscount} % dès {hotel.longStayNights} nuits</dd>
                  <dt>Règlement</dt><dd>À l’hôtel</dd>
                </dl>
                <Link className="btn" href={`/reserver?chambre=${room.slug}`}>
                  Choisir mes dates <span className="arrow" aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ink section">
        <div className="wrap">
          <h2 className="h2" data-split>Les autres chambres</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 32, marginTop: 48 }} data-reveal-group>
            {others.map((r) => (
              <Link key={r.id} href={`/chambres/${r.slug}`} style={{ textDecoration: "none", display: "grid", gap: 12 }}>
                <div className="arch-img" style={{ aspectRatio: "3 / 3.6", position: "relative" }}>
                  <Image src={r.image} alt={`Chambre ${r.name}`} fill sizes="(min-width: 900px) 30vw, 100vw" />
                </div>
                <h3 className="h3">{r.name}</h3>
                <p className="muted num">{fcfa(r.price)} la nuit</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
