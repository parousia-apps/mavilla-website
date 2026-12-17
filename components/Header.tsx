"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { hotel, nav, telHref } from "@/lib/hotel";
import { href, langOf, switchLang, toFrPath } from "@/lib/i18n";
import LogoMark from "./LogoMark";

export default function Header() {
  const pathname = usePathname();
  const lang = langOf(pathname);
  const frPath = toFrPath(pathname);
  const en = lang === "en";
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const overHero = ["/", "/chambres", "/restaurant", "/salles", "/tourisme", "/contact"].includes(frPath);

  useEffect(() => setOpen(false), [pathname]);
  const keepQuery = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.currentTarget.search = location.search;
  };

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
          <nav className="nav" aria-label={en ? "Main navigation" : "Navigation principale"}>
            {nav.slice(0, 4).map((n) => (
              <Link key={n.href} href={href(lang, n.href)} aria-current={frPath.startsWith(n.href) ? "page" : undefined}>
                {n[lang]}
              </Link>
            ))}
          </nav>
          <Link href={href(lang, "/")} className="brand" aria-label={en ? "Hôtel Mavilla, home" : "Hôtel Mavilla, accueil"}>
            <LogoMark title="Hôtel Mavilla" />
          </Link>
          <nav className="nav nav-right" aria-label={en ? "Secondary navigation" : "Navigation secondaire"}>
            {nav.slice(4).map((n) => (
              <Link key={n.href} href={href(lang, n.href)} aria-current={frPath.startsWith(n.href) ? "page" : undefined}>
                {n[lang]}
              </Link>
            ))}
            <a href={switchLang(pathname)} onClick={keepQuery} className="lang-switch" hrefLang={en ? "fr" : "en"} lang={en ? "fr" : "en"} aria-label={en ? "Version française" : "English version"}>
              {en ? "FR" : "EN"}
            </a>
            <Link href={href(lang, "/reserver")} className="btn btn-light">
              {en ? "Book" : "Réserver"}
            </Link>
          </nav>
          <button
            className="burger"
            aria-expanded={open}
            aria-controls="menu"
            aria-label={open ? (en ? "Close menu" : "Fermer le menu") : en ? "Open menu" : "Ouvrir le menu"}
            onClick={() => setOpen((o) => !o)}
          >
            <span />
          </button>
        </div>
      </header>
      <div id="menu" className="menu" data-open={open} aria-hidden={!open}>
        <nav aria-label={en ? "Mobile menu" : "Menu mobile"}>
          <Link className="big" href={href(lang, "/")} tabIndex={open ? 0 : -1}>{en ? "Home" : "Accueil"}</Link>
          {nav.map((n) => (
            <Link key={n.href} className="big" href={href(lang, n.href)} tabIndex={open ? 0 : -1}>
              {n[lang]}
            </Link>
          ))}
        </nav>
        <div className="menu-foot">
          <Link href={href(lang, "/reserver")} className="btn btn-light" style={{ justifySelf: "start" }} tabIndex={open ? 0 : -1}>
            {en ? "Book a room" : "Réserver une chambre"}
          </Link>
          <a href={switchLang(pathname)} onClick={keepQuery} hrefLang={en ? "fr" : "en"} lang={en ? "fr" : "en"} tabIndex={open ? 0 : -1}>
            {en ? "Version française" : "English version"}
          </a>
          <a href={telHref(hotel.phones[0])} tabIndex={open ? 0 : -1}>{hotel.phones[0]}</a>
          <a href={`mailto:${hotel.email}`} tabIndex={open ? 0 : -1}>{hotel.email}</a>
        </div>
      </div>
    </>
  );
}
