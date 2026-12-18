import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { one } from "@/lib/db";
import { logout } from "../actions";
import AdminNav from "./AdminNav";
import s from "../admin.module.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Espace hôtel", template: "%s · Espace hôtel" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const c = await one<{ b: number; t: number; m: number }>(
    `SELECT (SELECT COUNT(*) FROM bookings WHERE status='pending') AS b,
            (SELECT COUNT(*) FROM tour_bookings WHERE status='pending') AS t,
            (SELECT COUNT(*) FROM messages WHERE status='new') AS m`,
  );
  return (
    <div className={s.shell}>
      <aside className={s.side}>
        <Link href="/" className={s.brand} aria-label="Retour à l’accueil du site">
          <Image src="/images/logo-mavilla.png" alt="" width={40} height={40} />
          <span>
            <strong>Mavilla</strong>
            <small>Espace hôtel</small>
          </span>
        </Link>
        <AdminNav counts={{ b: Number(c?.b ?? 0), t: Number(c?.t ?? 0), m: Number(c?.m ?? 0) }}>
          <div className={s.sideFoot}>
            <Link href="/" target="_blank">Voir le site</Link>
            <form action={logout}>
              <button type="submit">Se déconnecter</button>
            </form>
          </div>
        </AdminNav>
      </aside>
      <main className={s.main}>{children}</main>
    </div>
  );
}
