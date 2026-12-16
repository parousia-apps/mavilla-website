import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import LoginForm from "./LoginForm";
import s from "../admin.module.css";
import LogoMark from "@/components/LogoMark";

export const metadata: Metadata = { title: "Connexion", robots: { index: false } };

export default async function Login() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className={s.login}>
      <div className={s.loginCard}>
        <div style={{ width: 96, color: "var(--accent)" }}>
          <LogoMark />
        </div>
        <h1 className="h2">Espace hôtel</h1>
        <p className="muted">Réservations, circuits, messages et tarifs.</p>
        <LoginForm />
      </div>
    </main>
  );
}
