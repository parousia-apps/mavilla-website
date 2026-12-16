import { setBookingStatus, setTourStatus, setMessageStatus } from "../actions";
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

export function StatusButtons({ id, status, kind }: { id: number; status: string; kind: "room" | "tour" }) {
  const action = kind === "room" ? setBookingStatus : setTourStatus;
  return (
    <div className={s.row}>
      {(next[status] ?? []).map((n) => (
        <form key={n.to} action={action}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value={n.to} />
          <button className={`${s.mini} ${n.ok ? s.miniOk : ""}`} type="submit">{n.label}</button>
        </form>
      ))}
    </div>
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
