"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { hotel, nav, telHref } from "@/lib/hotel";
import LogoMark from "./LogoMark";

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const overHero = ["/", "/chambres", "/restaurant", "/salles", "/tourisme", "/contact"].includes(pathname);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      setHidden(y > 400 && y > last + 4);
      if (y < last - 4) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className="header" data-solid={solid || open || !overHero} data-hidden={hidden && !open}>
        <div className="wrap header-in">
          <nav className="nav" aria-label="Navigation principale">
            {nav.slice(0, 4).map((n) => (
              <Link key={n.href} href={n.href} aria-current={pathname.startsWith(n.href) ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
          </nav>
          <Link href="/" className="brand" aria-label="Hôtel Mavilla, accueil">
            <LogoMark title="Hôtel Mavilla" />
          </Link>
          <nav className="nav nav-right" aria-label="Navigation secondaire">
            {nav.slice(4).map((n) => (
              <Link key={n.href} href={n.href} aria-current={pathname.startsWith(n.href) ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
            <Link href="/reserver" className="btn btn-light">
              Réserver
            </Link>
          </nav>
          <button
            className="burger"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span />
          </button>
        </div>
      </header>
      <div id="menu" className="menu" data-open={open} aria-hidden={!open}>
        <nav aria-label="Menu mobile">
          <Link className="big" href="/" tabIndex={open ? 0 : -1}>Accueil</Link>
          {nav.map((n) => (
            <Link key={n.href} className="big" href={n.href} tabIndex={open ? 0 : -1}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="menu-foot">
          <Link href="/reserver" className="btn btn-light" style={{ justifySelf: "start" }} tabIndex={open ? 0 : -1}>
            Réserver une chambre
          </Link>
          <a href={telHref(hotel.phones[0])} tabIndex={open ? 0 : -1}>{hotel.phones[0]}</a>
          <a href={`mailto:${hotel.email}`} tabIndex={open ? 0 : -1}>{hotel.email}</a>
        </div>
      </div>
    </>
  );
}
