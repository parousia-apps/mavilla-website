import { setBookingNote, setBookingStatus, setTourNote, setTourStatus, setMessageStatus } from "../actions";
import s from "../admin.module.css";

export const statusLabel: Record<string, string> = {
  pending: "En attente",
  confirmed: "Confirmée",
  cancelled: "Annulée",
  completed: "Séjour terminé",
  new: "Nouveau",
  read: "Lu",
  archived: "Archivé",
};

export function Status({ value }: { value: string }) {
  return <span className={`status status-${value}`}>{statusLabel[value] ?? value}</span>;
}

const next: Record<string, { to: string; label: string; ok?: boolean }[]> = {
  pending: [
    { to: "confirmed", label: "Confirmer", ok: true },
    { to: "cancelled", label: "Refuser" },
  ],
  confirmed: [
    { to: "completed", label: "Marquer terminé", ok: true },
    { to: "cancelled", label: "Annuler" },
  ],
  cancelled: [{ to: "pending", label: "Rouvrir" }],
  completed: [],
};

const mailHint: Record<string, string> = {
  confirmed: "confirmation",
  cancelled: "refus ou d’annulation",
  completed: "remerciement",
};

export function StatusButtons({ id, status, kind, email = "" }: { id: number; status: string; kind: "room" | "tour"; email?: string }) {
  const action = kind === "room" ? setBookingStatus : setTourStatus;
  const opts = next[status] ?? [];
  if (!opts.length) return null;
  const mailed = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && opts.some((n) => mailHint[n.to]);
  return (
    <form action={action} className={s.statusForm}>
      <input type="hidden" name="id" value={id} />
      <div className={s.row}>
        {opts.map((n) => (
          <button key={n.to} name="status" value={n.to} className={`${s.mini} ${n.ok ? s.miniOk : ""}`} type="submit">{n.label}</button>
        ))}
      </div>
      {mailed && (
        <details className={s.details}>
          <summary>Ajouter un mot au mail du client</summary>
          <textarea name="message" rows={3} placeholder="Facultatif. Il s’ajoute au mail automatique, par exemple : « Votre chambre sera prête dès midi. »" />
          <label className={s.quiet}>
            <input type="checkbox" name="notify" value="off" /> Changer le statut sans envoyer de mail
          </label>
        </details>
      )}
    </form>
  );
}

export function InternalNote({ id, kind, note }: { id: number; kind: "room" | "tour"; note: string }) {
  return (
    <>
      {note && (
        <div className={s.noteCard}>
          <strong>Note interne</strong>
          <p>{note}</p>
        </div>
      )}
      <details className={s.details}>
        <summary>{note ? "Modifier la note interne" : "Ajouter une note interne"}</summary>
        <form action={kind === "room" ? setBookingNote : setTourNote} className={s.compose}>
          <input type="hidden" name="id" value={id} />
          <textarea name="note" rows={2} defaultValue={note} placeholder="Visible seulement par l’équipe" aria-label="Note interne" />
          <div className={s.row}>
            <button className={s.mini} type="submit">Enregistrer la note</button>
          </div>
        </form>
      </details>
    </>
  );
}

export function MessageButtons({ id, status }: { id: number; status: string }) {
  const opts = status === "new" ? [{ to: "read", label: "Marquer lu", ok: true }, { to: "archived", label: "Archiver" }] : status === "read" ? [{ to: "archived", label: "Archiver" }, { to: "new", label: "Non lu" }] : [{ to: "read", label: "Désarchiver" }];
  return (
    <div className={s.row}>
      {opts.map((o) => (
        <form key={o.to} action={setMessageStatus}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value={o.to} />
          <button className={`${s.mini} ${o.ok ? s.miniOk : ""}`} type="submit">{o.label}</button>
        </form>
      ))}
    </div>
  );
}

export const shortDate = (iso: string) =>
  new Date(iso.slice(0, 10) + "T12:00:00Z").toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

export const stamp = (sqlDate: string) =>
  new Date(sqlDate.replace(" ", "T") + "Z").toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Porto-Novo" });

export function Pager({ page, pages, params }: { page: number; pages: number; params: Record<string, string> }) {
  if (pages < 2) return null;
  const to = (n: number) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
    if (n > 1) q.set("page", String(n));
    return `?${q}`;
  };
  const around = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return (
    <nav className={s.pager} aria-label="Pages">
      {page > 1 ? <a href={to(page - 1)} rel="prev">← Précédente</a> : <span aria-hidden="true">← Précédente</span>}
      {around.map((n, i) => (
        <span key={n} className={s.pagerGroup}>
          {i > 0 && n - around[i - 1] > 1 && <span className={s.gap}>…</span>}
          <a href={to(n)} aria-current={n === page ? "page" : undefined}>{n}</a>
        </span>
      ))}
      {page < pages ? <a href={to(page + 1)} rel="next">Suivante →</a> : <span aria-hidden="true">Suivante →</span>}
    </nav>
  );
}
