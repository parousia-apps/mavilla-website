import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getRooms, getTours } from "@/lib/data";
import { isCustomPhoto } from "@/lib/photos";
import PhotoEditor from "./PhotoEditor";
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
          <div key={r.id} className={s.cat}>
            <PhotoEditor kind="room" id={r.id} image={r.image} name={r.name} custom={isCustomPhoto(r.image)} />
            <form action={updateRoom} style={{ display: "grid", gap: 12 }}>
              <input type="hidden" name="id" value={r.id} />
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
              <details className={s.english}>
                <summary>Textes en anglais</summary>
                <div className="field">
                  <label htmlFor={`te-${r.id}`}>Accroche en anglais</label>
                  <input id={`te-${r.id}`} className="input" name="tagline_en" defaultValue={r.tagline_en} lang="en" />
                </div>
                <div className="field">
                  <label htmlFor={`de-${r.id}`}>Description en anglais</label>
                  <textarea id={`de-${r.id}`} className="textarea" name="description_en" defaultValue={r.description_en} style={{ minHeight: 90 }} lang="en" />
                </div>
              </details>
              <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                <label className="check" style={{ paddingTop: 0 }}>
                  <input type="checkbox" name="active" defaultChecked={!!r.active} /> <span>Visible et réservable</span>
                </label>
                <button className="btn btn-sm" type="submit">Enregistrer</button>
              </div>
            </form>
          </div>
        ))}
      </section>

      <section className={s.panel} style={{ marginTop: 24 }}>
        <h2>Circuits</h2>
        {tours.map((t) => (
          <div key={t.id} className={s.cat}>
            <PhotoEditor kind="tour" id={t.id} image={t.image} name={t.name} custom={isCustomPhoto(t.image)} />
            <form action={updateTour} style={{ display: "grid", gap: 12 }}>
              <input type="hidden" name="id" value={t.id} />
              <strong className="h3">{t.name}</strong>
              <div className={s.formGrid}>
                <div className="field">
                  <label htmlFor={`tp-${t.id}`}>Prix par personne (FCFA)</label>
                  <input id={`tp-${t.id}`} className="input" name="price" type="number" min={0} step={500} defaultValue={t.price} required />
                </div>
                <div className={`field ${s.wider}`}>
                  <label htmlFor={`ts-${t.id}`}>Résumé</label>
                  <input id={`ts-${t.id}`} className="input" name="summary" defaultValue={t.summary} />
                </div>
              </div>
              <div className="field">
                <label htmlFor={`tse-${t.id}`}>Résumé en anglais</label>
                <input id={`tse-${t.id}`} className="input" name="summary_en" defaultValue={t.summary_en} lang="en" />
              </div>
              <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                <label className="check" style={{ paddingTop: 0 }}>
                  <input type="checkbox" name="active" defaultChecked={!!t.active} /> <span>Proposé sur le site</span>
                </label>
                <button className="btn btn-sm" type="submit">Enregistrer</button>
              </div>
            </form>
          </div>
        ))}
      </section>
    </>
  );
}
