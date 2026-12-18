import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { all, one } from "@/lib/db";
import { getRooms, type Booking } from "@/lib/data";
import { fcfa } from "@/lib/hotel";
import { todayISO } from "@/lib/pricing";
import { InternalNote, Pager, Status, StatusButtons, shortDate, stamp } from "../ui";
import WriteToClient from "../WriteToClient";
import DeleteRequest from "../DeleteRequest";
import ManualBooking from "./ManualBooking";
import s from "../../admin.module.css";

export const metadata: Metadata = { title: "Réservations" };

const filters = [
  { v: "", label: "Toutes" },
  { v: "pending", label: "En attente" },
  { v: "confirmed", label: "Confirmées" },
  { v: "completed", label: "Terminées" },
  { v: "cancelled", label: "Annulées" },
];

type Props = { searchParams: Promise<{ statut?: string; q?: string; page?: string; saisir?: string }> };

const PER_PAGE = 20;

export default async function Reservations({ searchParams }: Props) {
  await requireAdmin();
  const { statut = "", q = "", page: rawPage = "1", saisir } = await searchParams;
  const where: string[] = [];
  const args: string[] = [];
  if (filters.some((f) => f.v === statut) && statut) {
    where.push("b.status = ?");
    args.push(statut);
  }
  if (q.trim()) {
    where.push("(b.name ILIKE ? OR b.ref ILIKE ? OR b.phone ILIKE ? OR b.email ILIKE ?)");
    const like = `%${q.trim()}%`;
    args.push(like, like, like, like);
  }
  const filter = where.length ? "WHERE " + where.join(" AND ") : "";
  const count = Number((await one<{ n: number }>(`SELECT COUNT(*) AS n FROM bookings b ${filter}`, args))?.n ?? 0);
  const pages = Math.max(1, Math.ceil(count / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number.parseInt(rawPage, 10) || 1));
  const [rows, rooms] = await Promise.all([
    all<Booking>(
      `SELECT b.*, r.name AS room_name FROM bookings b JOIN rooms r ON r.id = b.room_id
       ${filter}
       ORDER BY CASE b.status WHEN 'pending' THEN 0 ELSE 1 END, b.check_in DESC, b.id DESC LIMIT ${PER_PAGE} OFFSET ${(page - 1) * PER_PAGE}`,
      args,
    ),
    getRooms(true),
  ]);

  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Réservations</h1>
          <p>{count} résultat{count > 1 ? "s" : ""}{pages > 1 ? `, page ${page} sur ${pages}` : ""}. Confirmez chaque demande après avoir appelé le client.</p>
        </div>
        <form className={s.row} role="search">
          {statut && <input type="hidden" name="statut" value={statut} />}
          <label className="sr-only" htmlFor="q">Rechercher</label>
          <input id="q" className={`input ${s.search}`} name="q" defaultValue={q} placeholder="Nom, référence, téléphone" />
          <button className="btn btn-sm" type="submit">Rechercher</button>
        </form>
      </div>

      <details className={s.newBooking} id="nouvelle" open={saisir === "1"}>
        <summary className="btn btn-sm">Saisir une réservation</summary>
        <section className={s.panel}>
          <h2>Réservation prise au téléphone ou au comptoir</h2>
          <ManualBooking rooms={rooms.filter((r) => r.active).map((r) => ({ id: r.id, name: r.name }))} today={todayISO()} />
        </section>
      </details>

      <nav className={s.filters} aria-label="Filtrer par statut" style={{ marginBottom: 20 }}>
        {filters.map((f) => (
          <Link key={f.v} href={f.v ? `?statut=${f.v}` : "?"} aria-current={statut === f.v ? "page" : undefined}>{f.label}</Link>
        ))}
      </nav>

      <section className={s.panel}>
        {rows.length === 0 ? (
          <p className={s.empty}>Aucune réservation ne correspond.</p>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Client</th>
                  <th>Chambre</th>
                  <th>Séjour</th>
                  <th>Total</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b.id}>
                    <td className="num">
                      {b.ref}
                      <div className="muted" style={{ fontSize: "var(--t-xs)" }}>reçue le {stamp(b.created_at)}</div>
                    </td>
                    <td className={s.who}>
                      <strong>{b.name}</strong>
                      <a href={`tel:${b.phone.replace(/\s/g, "")}`}>{b.phone}</a>
                      {b.email !== "—" && <a href={`mailto:${b.email}?subject=${encodeURIComponent(`Votre réservation ${b.ref}`)}`}>{b.email}</a>}
                      <a href={`https://wa.me/${b.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                    </td>
                    <td data-label="Chambre">
                      {b.room_name}
                      <div className="muted">{b.guests} pers.</div>
                    </td>
                    <td className="num" data-label="Séjour">
                      {shortDate(b.check_in)} → {shortDate(b.check_out)}
                      <div className="muted">{b.nights} nuit{b.nights > 1 ? "s" : ""}{b.check_in === todayISO() ? ", arrive aujourd’hui" : ""}</div>
                    </td>
                    <td className="num" data-label="Total">
                      {fcfa(b.total)}
                      {b.discount > 0 && <div className="muted">remise {fcfa(b.discount)}</div>}
                    </td>
                    <td><Status value={b.status} /></td>
                    <td>
                      <StatusButtons id={b.id} status={b.status} kind="room" email={b.email} />
                      {(b.notes || b.arrival_time || b.airport_pickup || b.country) ? (
                        <details className={s.details}>
                          <summary>Détails du client</summary>
                          <p>
                            {[b.country && `Pays : ${b.country}`, b.arrival_time && `Arrivée vers ${b.arrival_time}`, b.airport_pickup ? "Navette aéroport demandée" : "", b.notes]
                              .filter(Boolean)
                              .join("\n")}
                          </p>
                        </details>
                      ) : null}
                      <InternalNote id={b.id} kind="room" note={b.admin_note} />
                      {b.email !== "—" && <WriteToClient id={b.id} kind="room" name={b.name} />}
                      <DeleteRequest id={b.id} kind="room" label={`${b.ref}, ${b.name}`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pager page={page} pages={pages} params={{ statut, q }} />
      </section>

    </>
  );
}
