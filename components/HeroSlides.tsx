"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import s from "./HeroSlides.module.css";

type Slide = { src: string; alt: string; caption: string };

export default function HeroSlides({ slides }: { slides: Slide[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => setI((n) => (n + 1) % slides.length), 6500);
    return () => clearTimeout(t);
  }, [i, paused, slides.length]);

  return (
    <div className={s.root}>
      {slides.map((sl, n) => (
        <div key={sl.src} className={s.slide} data-on={n === i} aria-hidden={n !== i}>
          <Image src={sl.src} alt={sl.alt} fill priority={n === 0} sizes="100vw" className={s.img} />
        </div>
      ))}
      <div className={s.scrim} />
      <div className={s.bar}>
        <p className={s.caption} aria-live="polite">{slides[i].caption}</p>
        <div className={s.controls}>
          <span className="num">
            {i + 1} / {slides.length}
          </span>
          <span className={s.track} aria-hidden="true">
            <span key={`${i}-${paused}`} className={s.fill} data-run={!paused} />
          </span>
          <button type="button" className={s.btn} onClick={() => setI((n) => (n - 1 + slides.length) % slides.length)} aria-label="Photo précédente">
            ←
          </button>
          <button type="button" className={s.btn} onClick={() => setI((n) => (n + 1) % slides.length)} aria-label="Photo suivante">
            →
          </button>
          <button type="button" className={s.btn} onClick={() => setPaused((p) => !p)} aria-label={paused ? "Relancer le diaporama" : "Mettre le diaporama en pause"}>
            {paused ? "▶" : "❚❚"}
          </button>
        </div>
      </div>
    </div>
  );
}
