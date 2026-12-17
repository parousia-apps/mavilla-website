"use client";

import { useEffect, useState } from "react";
import { unstable_isUnrecognizedActionError } from "next/navigation";

const KEY = "mavilla-reloaded-at";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  const stale = unstable_isUnrecognizedActionError(error);
  const [reloading, setReloading] = useState(stale);

  useEffect(() => {
    if (!stale) return;
    const last = Number(sessionStorage.getItem(KEY) || 0);
    // garde-fou : un seul rechargement automatique toutes les 30 s, pour ne jamais boucler
    if (Date.now() - last < 30_000) return setReloading(false);
    sessionStorage.setItem(KEY, String(Date.now()));
    window.location.reload();
  }, [stale]);

  return (
    <html lang="fr">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#4a0d16", color: "#fff", fontFamily: "Georgia, serif", padding: 24, textAlign: "center" }}>
        <title>Hôtel Mavilla Cotonou</title>
        <main style={{ maxWidth: 440 }}>
          {reloading ? (
            <p style={{ fontSize: 22 }}>Le site vient d’être mis à jour, la page se recharge…</p>
          ) : (
            <>
              <h1 style={{ fontWeight: 400, fontSize: 34, margin: "0 0 12px" }}>La page n’a pas pu s’afficher</h1>
              <p style={{ fontSize: 18, lineHeight: 1.5, margin: "0 0 28px" }}>
                {stale ? "Le site vient d’être mis à jour. Rechargez la page puis renvoyez le formulaire." : "Un incident passager l’a interrompue. Réessayez dans un instant."}
              </p>
              <button
                onClick={() => (stale ? window.location.reload() : retry())}
                style={{ background: "#fff", color: "#4a0d16", border: 0, padding: "14px 28px", fontSize: 16, cursor: "pointer", minHeight: 44 }}
              >
                Recharger la page
              </button>
            </>
          )}
        </main>
      </body>
    </html>
  );
}
