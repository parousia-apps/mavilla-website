import Link from "next/link";
import LogoMark from "@/components/LogoMark";

export default function NotFound() {
  return (
    <main className="red" style={{ minHeight: "100svh", display: "grid", placeItems: "center", padding: "48px 24px", textAlign: "center" }}>
      <div style={{ display: "grid", gap: 24, justifyItems: "center", maxWidth: 560 }}>
        <div style={{ width: 140 }}>
          <LogoMark />
        </div>
        <h1 className="display">Cette porte ne mène nulle part.</h1>
        <p className="lede">La page a peut-être changé d’adresse. Les chambres, elles, sont toujours là.</p>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", justifyContent: "center" }}>
          <Link href="/" className="btn btn-light">Retour à l’accueil</Link>
          <Link href="/reserver" className="btn btn-ghost">Réserver une chambre</Link>
        </div>
      </div>
    </main>
  );
}
