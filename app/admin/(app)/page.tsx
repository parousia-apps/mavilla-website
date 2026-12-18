import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { all, one } from "@/lib/db";
import type { Booking, Message } from "@/lib/data";
import { fcfa } from "@/lib/hotel";
import { addDays, todayISO } from "@/lib/pricing";
import { Status, StatusButtons, shortDate, stamp } from "./ui";
import s from "../admin.module.css";

export default async function Dashboard() {
  await requireAdmin();
  const today = todayISO();
  const [k, arrivals, pending, msgs] = await Promise.all([
    one<{ pending: number; arrivals: number; occupied: number; stock: number; msgs: number; month: number }>(
      `SELECT
        (SELECT COUNT(*) FROM bookings WHERE status='pending') + (SELECT COUNT(*) FROM tour_bookings WHERE status='pending') AS pending,
        (SELECT COUNT(*) FROM bookings WHERE status IN ('pending','confirmed') AND check_in = ?) AS arrivals,
        (SELECT COUNT(*) FROM bookings WHERE status IN ('pending','confirmed') AND check_in <= ? AND check_out > ?) AS occupied,
        (SELECT COALESCE(SUM(stock),0) FROM rooms WHERE active = 1) AS stock,
        (SELECT COUNT(*) FROM messages WHERE status='new') AS msgs,
        (SELECT COALESCE(SUM(total),0) FROM bookings WHERE status IN ('confirmed','completed') AND substr(check_in,1,7) = substr(?,1,7)) AS month`,
      [today, today, today, today],
    ),
    all<Booking>(
      `SELECT b.*, r.name AS room_name FROM bookings b JOIN rooms r ON r.id=b.room_id
       WHERE b.status IN ('pending','confirmed') AND b.check_in BETWEEN ? AND ? ORDER BY b.check_in LIMIT 12`,
      [today, addDays(today, 7)],
    ),
    all<Booking>(`SELECT b.*, r.name AS room_name FROM bookings b JOIN rooms r ON r.id=b.room_id WHERE b.status='pending' ORDER BY b.created_at DESC LIMIT 8`),
    all<Message>(`SELECT * FROM messages WHERE status='new' ORDER BY created_at DESC LIMIT 6`),
  ]);
  const occ = Number(k?.stock) ? Math.round((Number(k?.occupied) / Number(k?.stock)) * 100) : 0;

  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Bonjour</h1>
          <p>{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Porto-Novo" })}</p>
        </div>
        <Link href="/admin/reservations?saisir=1#nouvelle" className="btn btn-sm">Saisir une réservation</Link>
      </div>

      <div className={s.kpis}>
        <Link href="/admin/reservations?statut=pending" className={s.kpi} data-hot={Number(k?.pending) > 0}>
          <strong>{Number(k?.pending)}</strong>
          <span>demandes à traiter</span>
        </Link>
        <div className={s.kpi}>
          <strong>{Number(k?.arrivals)}</strong>
          <span>arrivées aujourd’hui</span>
        </div>
        <Link href="/admin/planning" className={s.kpi}>
          <strong>{occ} %</strong>
          <span>d’occupation ce soir ({Number(k?.occupied)} sur {Number(k?.stock)})</span>
        </Link>
        <div className={`${s.kpi} ${s.kpiMoney}`}>
          <strong>{fcfa(Number(k?.month))}</strong>
          <span>confirmés ce mois-ci</span>
        </div>
      </div>

      <div className={s.cols}>
        <section className={s.panel}>
          <h2>Demandes en attente</h2>
          {pending.length === 0 ? (
            <p className={s.empty}>Aucune demande en attente. Tout est à jour.</p>
          ) : (
            <div className={s.tableWrap}>
              <table className={s.table}>
                <tbody>
                  {pending.map((b) => (
                    <tr key={b.id}>
                      <td className={s.who}>
                        <strong>{b.name}</strong>
                        <a href={`tel:${b.phone.replace(/\s/g, "")}`}>{b.phone}</a>
                      </td>
                      <td>
                        {b.room_name}
                        <div className="muted num">{shortDate(b.check_in)} → {shortDate(b.check_out)}</div>
                        {b.admin_note && (
                          <div className={s.noteCard}>
                            <strong>Note interne</strong>
                            <p>{b.admin_note}</p>
                          </div>
                        )}
                      </td>
                      <td><StatusButtons id={b.id} status={b.status} kind="room" email={b.email} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className={s.panel}>
          <h2>Arrivées des 7 prochains jours</h2>
          {arrivals.length === 0 ? (
            <p className={s.empty}>Aucune arrivée prévue cette semaine.</p>
          ) : (
            <div className={s.tableWrap}>
              <table className={s.table}>
                <tbody>
                  {arrivals.map((b) => (
                    <tr key={b.id}>
                      <td className="num">{shortDate(b.check_in)}</td>
                      <td className={s.who}><strong>{b.name}</strong><span className="muted">{b.room_name}, {b.nights} nuit{b.nights > 1 ? "s" : ""}</span></td>
                      <td><Status value={b.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className={s.panel} style={{ gridColumn: "1 / -1" }}>
          <h2>Nouveaux messages</h2>
          {msgs.length === 0 ? (
            <p className={s.empty}>Pas de nouveau message.</p>
          ) : (
            <div className={s.tableWrap}>
              <table className={s.table}>
                <tbody>
                  {msgs.map((m) => (
                    <tr key={m.id}>
                      <td className="num muted">{stamp(m.created_at)}</td>
                      <td className={s.who}><strong>{m.name}</strong><a href={`mailto:${m.email}`}>{m.email}</a></td>
                      <td>{m.kind === "event" ? `Devis ${m.event_type}` : m.subject}</td>
                      <td className="muted">{m.message.slice(0, 90)}{m.message.length > 90 ? "…" : ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p style={{ marginTop: 12 }}><Link className="link" href="/admin/messages">Tous les messages</Link></p>
        </section>
      </div>
    </>
  );
}
