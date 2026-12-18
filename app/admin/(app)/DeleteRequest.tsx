"use client";

import { useActionState } from "react";
import { deleteRequest } from "../actions";
import s from "../admin.module.css";

const what = { room: "cette réservation", tour: "ce circuit", message: "ce message" };

export default function DeleteRequest({ id, kind, label }: { id: number; kind: "room" | "tour" | "message"; label: string }) {
  const [state, action, pending] = useActionState(deleteRequest, {});
  return (
    <details className={`${s.details} ${s.danger}`}>
      <summary>Supprimer</summary>
      <form action={action} className={s.compose}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="kind" value={kind} />
        <p className={s.warn}>Suppression définitive de {what[kind]} ({label}). Elle ne pourra pas être récupérée.</p>
        <label className={s.quiet} htmlFor={`owner-${kind}-${id}`}>Code patron</label>
        <input id={`owner-${kind}-${id}`} className={s.code} name="code" type="password" autoComplete="off" required />
        <div className={s.row}>
          <button className={`${s.mini} ${s.miniDanger}`} type="submit" disabled={pending}>{pending ? "Suppression…" : "Supprimer définitivement"}</button>
          {state.error && <span className={s.fail} role="alert">{state.error}</span>}
        </div>
      </form>
    </details>
  );
}
