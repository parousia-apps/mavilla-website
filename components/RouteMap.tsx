"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { usePathname } from "next/navigation";
import { fcfa, focusOf } from "@/lib/hotel";
import { href, langOf } from "@/lib/i18n";
import styles from "./RouteMap.module.css";

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type Stop = { slug: string; name: string; region: string; price: number; image: string; summary: string; highlights: string[] };

const POINTS: Record<string, [number, number]> = {
  cotonou: [540, 400],
  ouidah: [170, 440],
  ganvie: [440, 190],
  "porto-novo": [830, 260],
  agoualand: [700, 465],
};
const ROUTE = "M540,400 C440,470 270,500 170,440 C80,385 230,225 440,190 C610,160 770,170 830,260 C880,340 810,465 700,465";

export default function RouteMap({ stops }: { stops: Stop[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useIso(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference) and (min-width: 900px)", () => {
      const path = el.querySelector<SVGPathElement>("[data-route]")!;
      const boat = el.querySelector<SVGGElement>("[data-boat]")!;
      const len = path.getTotalLength();
      const fractions = stops.map((s) => nearestFraction(path, len, POINTS[s.slug] ?? [0, 0]));
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: () => "+=" + window.innerHeight * stops.length * 0.9,
          scrub: 0.8,
          pin: true,
          refreshPriority: -1,
          onUpdate(self) {
            const p = self.progress;
            let i = 0;
            fractions.forEach((f, k) => {
              if (p >= f - 0.04) i = k;
            });
            setActive(i);
          },
        },
      });
      tl.to(path, { strokeDashoffset: 0, duration: 1 }, 0).to(
        boat,
        { duration: 1, motionPath: { path, align: path, alignOrigin: [0.5, 0.5], autoRotate: true } },
        0,
      );
    });
    mm.add("(prefers-reduced-motion: no-preference) and (max-width: 899px)", () => {
      const path = el.querySelector<SVGPathElement>("[data-route]")!;
      const boat = el.querySelector<SVGGElement>("[data-boat]")!;
      const map = el.querySelector<SVGSVGElement>("svg")!;
      const len = path.getTotalLength();
      const fractions = stops.map((s) => nearestFraction(path, len, POINTS[s.slug] ?? [0, 0]));
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      setActive(0);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: map,
          start: "top 80%",
          end: "bottom 25%",
          scrub: 0.6,
          onUpdate(self) {
            let i = 0;
            fractions.forEach((f, k) => {
              if (self.progress >= f - 0.03) i = k;
            });
            setActive(i);
          },
        },
      });
      tl.to(path, { strokeDashoffset: 0, duration: 1 }, 0).to(
        boat,
        { duration: 1, motionPath: { path, align: path, alignOrigin: [0.5, 0.5], autoRotate: true } },
        0,
      );
    });
    return () => mm.revert();
  }, [stops]);

  const s = stops[active];
  const lang = langOf(usePathname());
  const t = lang === "en"
    ? { map: "Stylised map of the tours leaving from the hotel", sea: "Gulf of Guinea", lake: "Lake Nokoué", legend: "Departure from the hotel in Akpakpa. Guided visit and transport included, 10% off when you combine several stops.", step: (a: number, b: number) => `Stop ${a} of ${b}`, pp: "per person", see: (r: string) => `See the ${r} stop` }
    : { map: "Carte stylisée des circuits au départ de l’hôtel", sea: "Golfe de Guinée", lake: "Lac Nokoué", legend: "Départ de l’hôtel à Akpakpa. Visite guidée et transport compris, réduction de 10 % en combinant plusieurs étapes.", step: (a: number, b: number) => `Étape ${a} sur ${b}`, pp: "par personne", see: (r: string) => `Voir l’étape ${r}` };

  return (
    <div ref={root} className={styles.root}>
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.mapCol}>
          <svg viewBox="0 0 1000 600" className={styles.map} role="img" aria-label={t.map}>
            <path d="M0,540 C180,520 330,560 520,535 C700,512 850,548 1000,520 L1000,600 L0,600 Z" className={styles.sea} />
            <text x="60" y="585" className={styles.seaLabel}>{t.sea}</text>
            <ellipse cx="455" cy="205" rx="120" ry="62" className={styles.lake} />
            <text x="380" y="130" className={styles.lakeLabel}>{t.lake}</text>
            <path d={ROUTE} className={styles.routeGhost} />
            <path d={ROUTE} className={styles.route} data-route />
            {stops.map((st, i) => {
              const [x, y] = POINTS[st.slug] ?? [0, 0];
              return (
                <g key={st.slug} className={styles.stop} data-on={i <= active}>
                  <circle cx={x} cy={y} r={i === active ? 14 : 9} />
                  <text x={st.slug === "porto-novo" ? x - 22 : x + 22} y={y + 6} textAnchor={st.slug === "porto-novo" ? "end" : undefined}>{st.region}</text>
                </g>
              );
            })}
            <g data-boat className={styles.boat}>
              <path d="M-22,2.5 L-7,2.5 L-15,17 L-9,17 L5,2.5 L17,2.5 C24,2.5 24,-2.5 17,-2.5 L5,-2.5 L-9,-17 L-15,-17 L-7,-2.5 L-22,-2.5 L-26,-9 L-30,-9 L-27,0 L-30,9 L-26,9 Z" />
            </g>
          </svg>
          <p className={styles.legend}>
            {t.legend}
          </p>
        </div>

        <div className={styles.panelCol} aria-live="polite">
          {s && (
            <article key={s.slug} className={styles.panel}>
              <div className={styles.photo}>
                <Image src={s.image} alt={s.name} fill sizes="(min-width: 900px) 34vw, 90vw" style={focusOf(s.image)} />
              </div>
              <p className={styles.count}>
                {t.step(active + 1, stops.length)}
              </p>
              <h3 className={styles.name}>{s.region}</h3>
              <p className="muted">{s.summary}</p>
              <p className={styles.price}>
                <span className="num">{fcfa(s.price)}</span> <span className="muted">{t.pp}</span>
              </p>
              <Link href={href(lang, `/tourisme#${s.slug}`)} className="link">
                {t.see(s.region)}
              </Link>
            </article>
          )}
        </div>
      </div>

      <ol className={`wrap ${styles.list}`}>
        {stops.map((st) => (
          <li key={st.slug}>
            <div className={styles.listPhoto}>
              <Image src={st.image} alt={st.name} fill sizes="90vw" style={focusOf(st.image)} />
            </div>
            <h3 className={styles.name}>{st.region}</h3>
            <p className="muted">{st.summary}</p>
            <p className={styles.price}><span className="num">{fcfa(st.price)}</span> <span className="muted">{t.pp}</span></p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function nearestFraction(path: SVGPathElement, len: number, [x, y]: [number, number]) {
  let best = 0;
  let bestD = Infinity;
  for (let i = 0; i <= 400; i++) {
    const p = path.getPointAtLength((len * i) / 400);
    const d = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = i / 400;
    }
  }
  return best;
}
