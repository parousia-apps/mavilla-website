import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRoom, getRooms } from "@/lib/data";
import { fcfa, hotel } from "@/lib/hotel";
import { href } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import s from "../../pages.module.css";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const T = {
  fr: {
    crumbs: "Fil d’Ariane",
    home: "Accueil",
    rooms: "Chambres",
    alt: (n: string) => `Chambre ${n}`,
    night: "la nuit",
    facts: (c: number) => [
      ["Capacité", `${c} personnes`],
      ["Petit-déjeuner", `Inclus, ${hotel.breakfast}`],
      ["Arrivée", `Dès ${hotel.checkIn}`],
      ["Départ", `Avant ${hotel.checkOut}`],
      ["Long séjour", `−${hotel.longStayDiscount} % dès ${hotel.longStayNights} nuits`],
      ["Règlement", "À l’hôtel"],
    ],
    dates: "Choisir mes dates",
    others: "Les autres chambres",
  },
  en: {
    crumbs: "Breadcrumb",
    home: "Home",
    rooms: "Rooms",
    alt: (n: string) => `${n} room`,
    night: "per night",
    facts: (c: number) => [
      ["Capacity", `${c} guests`],
      ["Breakfast", "Included, 7 to 10 am"],
      ["Check-in", "From 1 pm"],
      ["Check-out", "By noon"],
      ["Long stay", `${hotel.longStayDiscount}% off from ${hotel.longStayNights} nights`],
      ["Payment", "At the hotel"],
    ],
    dates: "Choose my dates",
    others: "Our other rooms",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = await getRoom((await params).slug, await getLang());
  if (!room) return {};
  return { title: room.name, description: room.description, openGraph: { images: [room.image] } };
}

export default async function RoomPage({ params }: Props) {
  const { slug } = await params;
  const lang = await getLang();
  const t = T[lang];
  const [room, rooms] = await Promise.all([getRoom(slug, lang), getRooms(false, lang)]);
  if (!room) notFound();
  const others = rooms.filter((r) => r.id !== room.id);

  return (
    <>
      <section className="paper" style={{ paddingTop: 140 }}>
        <div className="wrap">
          <nav className="crumbs" aria-label={t.crumbs} style={{ color: "var(--text-muted)" }}>
            <Link href={href(lang, "/")}>{t.home}</Link>
            <span aria-hidden="true">/</span>
            <Link href={href(lang, "/chambres")}>{t.rooms}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{room.name}</span>
          </nav>
          <div className={s.detail} style={{ paddingBottom: 120 }}>
            <div className={`arch-img ${s.detailImg}`} data-reveal data-y="60">
              <Image src={room.image} alt={t.alt(room.name)} fill priority sizes="(min-width: 900px) 50vw, 100vw" />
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
                  <span className="muted"> {t.night}</span>
                </p>
                <dl>
                  {t.facts(room.capacity).map(([k, v]) => (
                    <div key={k} style={{ display: "contents" }}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                <Link className="btn" href={href(lang, `/reserver?chambre=${room.slug}`)}>
                  {t.dates} <span className="arrow" aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="ink section">
        <div className="wrap">
          <h2 className="h2" data-split>{t.others}</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 32, marginTop: 48 }} data-reveal-group>
            {others.map((r) => (
              <Link key={r.id} href={href(lang, `/chambres/${r.slug}`)} style={{ textDecoration: "none", display: "grid", gap: 12 }}>
                <div className="arch-img" style={{ aspectRatio: "3 / 3.6", position: "relative" }}>
                  <Image src={r.image} alt={t.alt(r.name)} fill sizes="(min-width: 900px) 30vw, 100vw" />
                </div>
                <h3 className="h3">{r.name}</h3>
                <p className="muted num">{fcfa(r.price)} {t.night}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
