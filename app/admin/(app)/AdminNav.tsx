"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import s from "../admin.module.css";

export default function AdminNav({ counts }: { counts: { b: number; t: number; m: number } }) {
  const path = usePathname();
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    nav.current?.querySelector("[aria-current=page]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [path]);
  const items = [
    { href: "/admin", label: "Tableau de bord" },
    { href: "/admin/reservations", label: "Réservations", n: counts.b },
    { href: "/admin/planning", label: "Planning" },
    { href: "/admin/circuits", label: "Circuits", n: counts.t },
    { href: "/admin/messages", label: "Messages et devis", n: counts.m },
    { href: "/admin/catalogue", label: "Chambres et tarifs" },
  ];
  return (
    <nav ref={nav} className={s.nav} aria-label="Back office">
      {items.map((i) => (
        <Link key={i.href} href={i.href} aria-current={(i.href === "/admin" ? path === "/admin" : path.startsWith(i.href)) ? "page" : undefined}>
          {i.label}
          {!!i.n && <span className={s.badge} aria-label={`${i.n} en attente`}>{i.n}</span>}
        </Link>
      ))}
    </nav>
  );
}
