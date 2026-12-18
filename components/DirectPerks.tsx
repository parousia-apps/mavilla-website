"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { href, langOf } from "@/lib/i18n";
import { hotel } from "@/lib/hotel";
import s from "./DirectPerks.module.css";

const KEY = "mavilla-perks";
const T = {
  fr: {
    title: "Le saviez-vous ?",
    lede: "Réservez en direct sur notre site :",
    perks: [
      ["Le petit-déjeuner compris", `servi de ${hotel.breakfast.replace(" – ", " à ")}`],
      ["La navette aéroport gratuite", "à demander en réservant"],
      [`−${hotel.longStayDiscount} % dès ${hotel.longStayNights} nuits`, "appliqué automatiquement"],
      ["Aucun paiement en ligne", "vous réglez sur place, à l’hôtel"],
    ],
    cta: "Voir les disponibilités",
    close: "Fermer",
    alt: "Pirogue sur le lac Nokoué, vers Ganvié",
  },
  en: {
    title: "Did you know?",
    lede: "Book direct on our website:",
    perks: [
      ["Breakfast included", "served from 7 to 11 am"],
      ["Free airport shuttle", "just ask when you book"],
      [`${hotel.longStayDiscount}% off from ${hotel.longStayNights} nights`, "applied automatically"],
      ["No online payment", "you pay at the hotel"],
    ],
    cta: "Check availability",
    close: "Close",
    alt: "A pirogue on Lake Nokoué, towards Ganvié",
  },
};

export default function DirectPerks() {
  const path = usePathname();
  const lang = langOf(path);
  const t = T[lang];
  const ref = useRef<HTMLDialogElement>(null);
  const hidden = /\/(reserver|book|admin)/.test(path);

  useEffect(() => {
    if (hidden) return;
    try {
      if (localStorage.getItem(KEY)) return;
    } catch {
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    const busy = () =>
      !!document.activeElement?.matches("input, textarea, select, [contenteditable]") ||
      !!document.querySelector('dialog[open], .menu[data-open="true"]');
    const tryOpen = () => {
      const d = ref.current;
      if (!d || d.open) return;
      if (busy()) {
        timer = setTimeout(tryOpen, 5000);
        return;
      }
      // sur téléphone, une fenêtre plein écran pénalise le référencement : simple carte en bas
      if (matchMedia("(max-width: 640px)").matches) {
        const prev = document.activeElement as HTMLElement | null;
        d.show();
        prev?.focus?.({ preventScroll: true });
      } else d.showModal();
      try { localStorage.setItem(KEY, String(Date.now())); } catch {}
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && ref.current?.open && ref.current.close();
    timer = setTimeout(tryOpen, 12000);
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
    };
  }, [hidden]);

  if (hidden) return null;

  return (
    <dialog ref={ref} className={s.box} aria-labelledby="perks-title" onClick={(e) => e.target === ref.current && ref.current?.close()}>
      <div className={s.inner}>
        <div className={s.photo}>
          <Image src="/images/tourisme/ganvie-pirogue.jpg" alt={t.alt} fill sizes="(min-width: 641px) 360px, 0px" />
        </div>
        <div className={s.body}>
          <button className={s.close} type="button" aria-label={t.close} onClick={() => ref.current?.close()}>
            <span aria-hidden="true">×</span>
          </button>
          <h2 id="perks-title" className={s.title}>{t.title}</h2>
          <p className={s.lede}>{t.lede}</p>
          <ul className={s.perks}>
            {t.perks.map(([a, b], i) => (
              <li key={a} style={{ "--i": i } as React.CSSProperties}>
                <strong>{a}</strong>
                <span>{b}</span>
              </li>
            ))}
          </ul>
          <Link className={`btn ${s.cta}`} href={href(lang, "/reserver")} onClick={() => ref.current?.close()}>
            {t.cta} <span className="arrow" aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </dialog>
  );
}
