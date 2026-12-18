"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "../admin.module.css";

export default function AdminNav({ counts, children }: { counts: { b: number; t: number; m: number }; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 800px)");
    const sync = () => setMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const items = [
    { href: "/admin", label: "Tableau de bord" },
    { href: "/admin/reservations", label: "Réservations", n: counts.b },
    { href: "/admin/planning", label: "Planning" },
    { href: "/admin/circuits", label: "Circuits", n: counts.t },
    { href: "/admin/messages", label: "Messages et devis", n: counts.m },
    { href: "/admin/catalogue", label: "Chambres et tarifs" },
  ];
  const waiting = counts.b + counts.t + counts.m;
  const current = items.find((i) => (i.href === "/admin" ? path === "/admin" : path.startsWith(i.href)));
  return (
    <>
      <button type="button" className={s.menuBtn} aria-expanded={open} aria-controls="admin-drawer" onClick={() => setOpen((o) => !o)}>
        <span className={s.menuIcon} data-open={open} aria-hidden="true"><i /><i /><i /></span>
        <span>{open ? "Fermer" : current?.label ?? "Menu"}</span>
        {!open && waiting > 0 && <span className={s.badge} aria-label={`${waiting} en attente`}>{waiting}</span>}
      </button>
      <div id="admin-drawer" className={s.drawer} data-open={open} inert={mobile && !open}>
        <nav className={s.nav} aria-label="Back office">
          {items.map((i, k) => (
            <Link key={i.href} href={i.href} style={{ "--i": k } as React.CSSProperties} aria-current={i === current ? "page" : undefined}>
              {i.label}
              {!!i.n && <span className={s.badge} aria-label={`${i.n} en attente`}>{i.n}</span>}
            </Link>
          ))}
        </nav>
        {children}
      </div>
    </>
  );
}
