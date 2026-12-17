import Link from "next/link";
import LogoMark from "@/components/LogoMark";
import { href } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

const T = {
  fr: { title: "Cette porte ne mène nulle part.", text: "La page a peut-être changé d’adresse. Les chambres, elles, sont toujours là.", home: "Retour à l’accueil", book: "Réserver une chambre" },
  en: { title: "This door leads nowhere.", text: "The page may have moved. The rooms, however, are still here.", home: "Back to the home page", book: "Book a room" },
};

export default async function NotFound() {
  const lang = await getLang();
  const t = T[lang];
  return (
    <main className="red" style={{ minHeight: "100svh", display: "grid", placeItems: "center", padding: "48px 24px", textAlign: "center" }}>
      <div style={{ display: "grid", gap: 24, justifyItems: "center", maxWidth: 560 }}>
        <div style={{ width: 140 }}>
          <LogoMark />
        </div>
        <h1 className="display">{t.title}</h1>
        <p className="lede">{t.text}</p>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
          <Link href={href(lang, "/")} className="btn btn-light">{t.home}</Link>
          <Link href={href(lang, "/reserver")} className="btn btn-ghost">{t.book}</Link>
        </div>
      </div>
    </main>
  );
}
