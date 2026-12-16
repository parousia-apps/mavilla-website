import type { Metadata } from "next";
import Image from "next/image";
import { requireAdmin } from "@/lib/auth";
import { getRooms, getTours } from "@/lib/data";
import { updateRoom, updateTour } from "../../actions";
import s from "../../admin.module.css";

export const metadata: Metadata = { title: "Chambres et tarifs" };

export default async function Catalogue() {
  await requireAdmin();
  const [rooms, tours] = await Promise.all([getRooms(true), getTours(true)]);
  return (
    <>
      <div className={s.head}>
        <div>
          <h1>Chambres et tarifs</h1>
          <p>Les changements s’affichent tout de suite sur le site. Les réservations déjà faites gardent leur prix.</p>
        </div>
      </div>

      <section className={s.panel}>
        <h2>Chambres</h2>
        {rooms.map((r) => (
          <form key={r.id} action={updateRoom} className={s.cat}>
            <input type="hidden" name="id" value={r.id} />
            <div className={s.catImg}><Image src={r.image} alt="" fill sizes="120px" /></div>
            <div style={{ display: "grid", gap: 12 }}>
              <strong className="h3">{r.name}</strong>
              <div className={s.formGrid}>
                <div className="field">
                  <label htmlFor={`p-${r.id}`}>Prix par nuit (FCFA)</label>
                  <input id={`p-${r.id}`} className="input" name="price" type="number" min={0} step={500} defaultValue={r.price} required />
                </div>
                <div className="field">
                  <label htmlFor={`k-${r.id}`}>Nombre de chambres</label>
                  <input id={`k-${r.id}`} className="input" name="stock" type="number" min={0} defaultValue={r.stock} required />
                </div>
                <div className={`field ${s.wide}`}>
                  <label htmlFor={`t-${r.id}`}>Accroche</label>
                  <input id={`t-${r.id}`} className="input" name="tagline" defaultValue={r.tagline} />
                </div>
              </div>
              <div className="field">
                <label htmlFor={`d-${r.id}`}>Description</label>
                <textarea id={`d-${r.id}`} className="textarea" name="description" defaultValue={r.description} style={{ minHeight: 90 }} />
              </div>
              <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                <label className="check" style={{ paddingTop: 0 }}>
                  <input type="checkbox" name="active" defaultChecked={!!r.active} /> <span>Visible et réservable</span>
                </label>
                <button className="btn btn-sm" type="submit">Enregistrer</button>
              </div>
            </div>
          </form>
        ))}
      </section>

      <section className={s.panel} style={{ marginTop: 24 }}>
        <h2>Circuits</h2>
        {tours.map((t) => (
          <form key={t.id} action={updateTour} className={s.cat}>
            <input type="hidden" name="id" value={t.id} />
            <div className={s.catImg}><Image src={t.image} alt="" fill sizes="120px" /></div>
            <div style={{ display: "grid", gap: 12 }}>
              <strong className="h3">{t.name}</strong>
              <div className={s.formGrid}>
                <div className="field">
                  <label htmlFor={`tp-${t.id}`}>Prix par personne (FCFA)</label>
                  <input id={`tp-${t.id}`} className="input" name="price" type="number" min={0} step={500} defaultValue={t.price} required />
                </div>
                <div className={`field ${s.wide}`} style={{ gridColumn: "span 3" }}>
                  <label htmlFor={`ts-${t.id}`}>Résumé</label>
                  <input id={`ts-${t.id}`} className="input" name="summary" defaultValue={t.summary} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                <label className="check" style={{ paddingTop: 0 }}>
                  <input type="checkbox" name="active" defaultChecked={!!t.active} /> <span>Proposé sur le site</span>
                </label>
                <button className="btn btn-sm" type="submit">Enregistrer</button>
              </div>
            </div>
          </form>
        ))}
      </section>
    </>
  );
}
