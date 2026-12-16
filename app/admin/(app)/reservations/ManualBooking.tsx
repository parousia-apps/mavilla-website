"use client";

import { useActionState } from "react";
import { createManualBooking } from "../../actions";
import s from "../../admin.module.css";

export default function ManualBooking({ rooms, today }: { rooms: { id: number; name: string }[]; today: string }) {
  const [state, action, pending] = useActionState(createManualBooking, {});
  return (
    <form action={action} style={{ display: "grid", gap: 16 }}>
      {state.error && <p className={s.err} role="alert">{state.error}</p>}
      {state.ok && <p className={s.ok} role="status">{state.ok}</p>}
      <div className={s.formGrid}>
        <div className="field">
          <label htmlFor="m-room">Chambre</label>
          <select id="m-room" name="room" className="select" required>
            {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="m-in">Arrivée</label>
          <input id="m-in" name="check_in" type="date" className="input" defaultValue={today} required />
        </div>
        <div className="field">
          <label htmlFor="m-out">Départ</label>
          <input id="m-out" name="check_out" type="date" className="input" required />
        </div>
        <div className="field">
          <label htmlFor="m-g">Personnes</label>
          <select id="m-g" name="guests" className="select" defaultValue="2">
            <option>1</option><option>2</option><option>3</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="m-name">Nom du client</label>
          <input id="m-name" name="name" className="input" required autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor="m-phone">Téléphone</label>
          <input id="m-phone" name="phone" type="tel" className="input" required autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor="m-email">E-mail <span className="muted">(facultatif)</span></label>
          <input id="m-email" name="email" type="email" className="input" autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor="m-status">Statut</label>
          <select id="m-status" name="status" className="select" defaultValue="confirmed">
            <option value="confirmed">Confirmée</option>
            <option value="pending">En attente</option>
          </select>
        </div>
        <div className={`field ${s.wide}`}>
          <label htmlFor="m-notes">Notes <span className="muted">(facultatif)</span></label>
          <input id="m-notes" name="notes" className="input" />
        </div>
        <button className="btn" type="submit" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer la réservation"}</button>
      </div>
    </form>
  );
}
