import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { all } from "@/lib/db";
import { getRooms } from "@/lib/data";
import { addDays, isISODate, todayISO } from "@/lib/pricing";
import s from "../../admin.module.css";

export const metadata: Metadata = { title: "Planning" };

const DAYS = 21;
type Props = { searchParams: Promise<{ debut?: string }> };

export default async function Planning({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const start = sp.debut && isISODate(sp.debut) ? sp.debut : todayISO();
  const end = addDays(start, DAYS);
  const days = Array.from({ length: DAYS }, (_, i) => addDays(start, i));
  const [rooms, bookings] = await Promise.all([
    getRooms(true),
    all<{ room_id: number; check_in: string; check_out: string }>(
      `SELECT room_id, check_in, check_out FROM bookings WHERE status IN ('pending','confirmed') AND check_in < ? AND check_out > ?`,
      [end, start],
    ),
  ]);

  const level = (used: number, stock: number) => {
    if (!used) return 0;
    const r = used / Math.max(1, stock);
    return r >= 1 ? 3 : r >= 0.5 ? 2 : 1;
  };

  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Planning</h1>
          <p>Chambres occupées par nuit, demandes en attente comprises. Chaque case indique « occupées / total ».</p>
        </div>
        <div className={s.row}>
          <Link className={s.mini} style={{ display: "inline-flex", alignItems: "center" }} href={`?debut=${addDays(start, -DAYS)}`}>← Période précédente</Link>
          <Link className={s.mini} style={{ display: "inline-flex", alignItems: "center" }} href="?">Aujourd’hui</Link>
          <Link className={s.mini} style={{ display: "inline-flex", alignItems: "center" }} href={`?debut=${end}`}>Période suivante →</Link>
        </div>
      </div>
      <section className={s.panel}>
        <div className={s.tableWrap}>
          <table className={s.plan}>
            <thead>
              <tr>
                <th scope="col">Chambre</th>
                {days.map((d) => {
                  const dt = new Date(d + "T12:00:00Z");
                  return (
                    <th key={d} scope="col">
                      {dt.toLocaleDateString("fr-FR", { weekday: "short", timeZone: "UTC" }).replace(".", "")}
                      <br />
                      {dt.getUTCDate()}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.id}>
                  <th scope="row">
                    {r.name}
                    <div className="muted" style={{ fontWeight: 400 }}>{r.stock} chambres</div>
                  </th>
                  {days.map((d) => {
                    const used = bookings.filter((b) => Number(b.room_id) === r.id && b.check_in <= d && b.check_out > d).length;
                    return (
                      <td key={d} data-l={level(used, r.stock)} title={`${r.name}, ${d} : ${used} sur ${r.stock}`}>
                        {used}/{r.stock}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className={s.legend}>
          <span><i style={{ background: "#eef0ee" }} /> libre</span>
          <span><i style={{ background: "#ffd9d6" }} /> moins de la moitié</span>
          <span><i style={{ background: "#ff8f86" }} /> plus de la moitié</span>
          <span><i style={{ background: "var(--accent)" }} /> complet</span>
        </div>
      </section>
    </>
  );
}
