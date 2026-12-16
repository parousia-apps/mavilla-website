"use client";

import { useActionState } from "react";
import { login } from "../actions";
import s from "../admin.module.css";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, {});
  return (
    <form action={action} style={{ display: "grid", gap: 16 }}>
      {state.error && <p className={s.err} role="alert">{state.error}</p>}
      <div className="field">
        <label htmlFor="pw">Mot de passe</label>
        <input id="pw" className="input" type="password" name="password" autoComplete="current-password" required autoFocus />
      </div>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
