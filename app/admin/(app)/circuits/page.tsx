import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { all } from "@/lib/db";
import { getTours, type TourBooking } from "@/lib/data";
import { fcfa } from "@/lib/hotel";
import { InternalNote, Status, StatusButtons, shortDate, stamp } from "../ui";
import WriteToClient from "../WriteToClient";
import DeleteRequest from "../DeleteRequest";
import s from "../../admin.module.css";

export const metadata: Metadata = { title: "Circuits" };

export default async function Circuits() {
  await requireAdmin();
  const [rows, tours] = await Promise.all([
    all<TourBooking>(`SELECT * FROM tour_bookings ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END, date ASC LIMIT 300`),
    getTours(true),
  ]);
  const names = new Map(tours.map((t) => [t.id, t.region]));

  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Circuits</h1>
          <p>Demandes de visites guidées. Appelez le client pour fixer l’heure de départ, puis confirmez.</p>
        </div>
      </div>
      <section className={s.panel}>
        {rows.length === 0 ? (
          <p className={s.empty}>Aucune demande de circuit pour l’instant.</p>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Client</th>
                  <th>Étapes</th>
                  <th>Date</th>
                  <th>Pers.</th>
                  <th>Total</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr key={t.id}>
                    <td className="num">{t.ref}<div className="muted" style={{ fontSize: "var(--t-xs)" }}>{stamp(t.created_at)}</div></td>
                    <td className={s.who}>
                      <strong>{t.name}</strong>
                      <a href={`tel:${t.phone.replace(/\s/g, "")}`}>{t.phone}</a>
                      <a href={`mailto:${t.email}`}>{t.email}</a>
                    </td>
                    <td data-label="Étapes">
                      {(JSON.parse(t.tour_ids) as number[]).map((id) => names.get(id) ?? "?").join(", ")}
                      <div className="muted">{t.language === "en" ? "En anglais" : "En français"}, départ {t.pickup === "hotel" ? "de l’hôtel" : "autre lieu"}</div>
                      {t.notes && <details className={s.details}><summary>Précisions</summary><p>{t.notes}</p></details>}
                    </td>
                    <td className="num" data-label="Date">{shortDate(t.date)}</td>
                    <td className="num" data-label="Personnes">{t.people}</td>
                    <td className="num" data-label="Total">{fcfa(t.total)}{t.discount > 0 && <div className="muted">package −{fcfa(t.discount)}</div>}</td>
                    <td><Status value={t.status} /></td>
                    <td>
                      <StatusButtons id={t.id} status={t.status} kind="tour" email={t.email} />
                      <InternalNote id={t.id} kind="tour" note={t.admin_note} />
                      <WriteToClient id={t.id} kind="tour" name={t.name} />
                      <DeleteRequest id={t.id} kind="tour" label={`${t.ref}, ${t.name}`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
