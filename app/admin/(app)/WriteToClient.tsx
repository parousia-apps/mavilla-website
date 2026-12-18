"use client";

import { useActionState } from "react";
import { writeToClient } from "../actions";
import s from "../admin.module.css";

export default function WriteToClient({ id, kind, name }: { id: number; kind: "room" | "tour"; name: string }) {
  const [state, action, pending] = useActionState(writeToClient, {});
  return (
    <details className={s.details}>
      <summary>Écrire au client</summary>
      <form action={action} className={s.compose}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="kind" value={kind} />
        <label className="sr-only" htmlFor={`msg-${kind}-${id}`}>Message pour {name}</label>
        <textarea key={state.at ?? 0} id={`msg-${kind}-${id}`} name="message" rows={3} defaultValue={state.error ? state.message : ""} placeholder={`Votre message pour ${name}. Il partira dans un e-mail aux couleurs de l’hôtel.`} required />
        <div className={s.row}>
          <button className={`${s.mini} ${s.miniOk}`} type="submit" disabled={pending}>{pending ? "Envoi…" : "Envoyer l’e-mail"}</button>
          {state.ok && <span className={s.sent} role="status">Envoyé au client, copie à l’hôtel.</span>}
          {state.error && <span className={s.fail} role="alert">{state.error}</span>}
        </div>
      </form>
    </details>
  );
}
