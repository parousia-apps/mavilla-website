"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { usePathname } from "next/navigation";
import { href, langOf } from "@/lib/i18n";
import type { Scene } from "@/lib/tour-scenes";
import s from "./VisitTour.module.css";

gsap.registerPlugin(MotionPathPlugin);

type RoomInfo = Record<string, { name: string; price: string }>;

const TRAIL =
  "M20,40 C120,6 200,70 300,36 S480,4 580,38 S760,70 860,34 S960,20 980,30";

export default function VisitTour({
  scenes,
  rooms,
}: {
  scenes: Scene[];
  rooms: RoomInfo;
}) {
  const lang = langOf(usePathname());
  const en = lang === "en";
  const [index, setIndex] = useState(0);
  const [spot, setSpot] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const doors = useRef<HTMLDivElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const plane = useRef<HTMLLIElement>(null);
  const busy = useRef(false);
  const pan = useRef({ x: 0.5, y: 0.5 });
  const quick = useRef<{
    x?: gsap.QuickToFunc;
    y?: gsap.QuickToFunc;
    rx?: gsap.QuickToFunc;
    ry?: gsap.QuickToFunc;
  }>({});
  const progress = useRef(0);
  const [points, setPoints] = useState<{ x: number; y: number }[]>([]);
  const scene = scenes[index];
  const next = scenes[index + 1];
  const prev = scenes[index - 1];

  const layout = useCallback(() => {
    const st = stage.current;
    const bx = box.current;
    if (!st || !bx) return;
    const W = st.clientWidth;
    const H = st.clientHeight;
    const { w, h } = scenes[index];
    const k = Math.min((W - 48) / w, (H - 48) / h) * 1.04;
    const bw = w * k;
    const bh = h * k;
    gsap.set(bx, {
      width: bw,
      height: bh,
      left: (W - bw) / 2,
      top: (H - bh) / 2,
    });
    const ox = Math.max(0, bw - W) / 2;
    const oy = Math.max(0, bh - H) / 2;
    bx.dataset.ox = String(ox);
    bx.dataset.oy = String(oy);
    quick.current.x?.(-(pan.current.x - 0.5) * 2 * ox);
    quick.current.y?.(-(pan.current.y - 0.5) * 2 * oy);
  }, [index, scenes]);

  useLayoutEffect(() => {
    const bx = box.current!;
    quick.current.x = gsap.quickTo(bx, "x", {
      duration: 1.2,
      ease: "power3.out",
    });
    quick.current.y = gsap.quickTo(bx, "y", {
      duration: 1.2,
      ease: "power3.out",
    });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(bx, { transformPerspective: 1400 });
      quick.current.rx = gsap.quickTo(bx, "rotationX", {
        duration: 1.4,
        ease: "power3.out",
      });
      quick.current.ry = gsap.quickTo(bx, "rotationY", {
        duration: 1.4,
        ease: "power3.out",
      });
    }
  }, []);

  useLayoutEffect(() => {
    layout();
    const ro = new ResizeObserver(layout);
    ro.observe(stage.current!);
    return () => ro.disconnect();
  }, [layout]);

  const look = (e: React.PointerEvent) => {
    const r = stage.current!.getBoundingClientRect();
    pan.current = {
      x: (e.clientX - r.left) / r.width,
      y: (e.clientY - r.top) / r.height,
    };
    const bx = box.current!;
    quick.current.x?.(-(pan.current.x - 0.5) * 2 * Number(bx.dataset.ox || 0));
    quick.current.y?.(-(pan.current.y - 0.5) * 2 * Number(bx.dataset.oy || 0));
    quick.current.ry?.((pan.current.x - 0.5) * 7);
    quick.current.rx?.(-(pan.current.y - 0.5) * 5);
  };

  useLayoutEffect(() => {
    const path = trail.current!;
    const len = path.getTotalLength();
    setPoints(
      scenes.map((_, i) => {
        const p = path.getPointAtLength(
          (len * i) / Math.max(1, scenes.length - 1),
        );
        return { x: p.x / 10, y: (p.y / 76) * 100 };
      }),
    );
  }, [scenes]);

  useEffect(() => {
    const path = trail.current!;
    const len = path.getTotalLength();
    const to = scenes.length > 1 ? index / (scenes.length - 1) : 0;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = plane.current!;
    const box = el.parentElement!;
    const place = (t: number) => {
      const a = path.getPointAtLength(len * Math.min(t, 0.999));
      const b = path.getPointAtLength(len * Math.min(t + 0.001, 1));
      const angle = (Math.atan2(((b.y - a.y) * box.clientHeight) / 76, ((b.x - a.x) * box.clientWidth) / 1000) * 180) / Math.PI;
      el.style.left = `${a.x / 10}%`;
      el.style.top = `${(a.y / 76) * 100}%`;
      el.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
    };
    const o = { t: progress.current };
    gsap.to(o, { t: to, duration: reduce ? 0 : 1.6, ease: "power2.inOut", onUpdate: () => place(o.t), onStart: () => place(o.t) });
    place(o.t);
    progress.current = to;
    path.style.strokeDasharray = `${len}`;
    gsap.to(path, {
      strokeDashoffset: len * (1 - to),
      duration: reduce ? 0 : 1.6,
      ease: "power2.inOut",
    });
  }, [index, scenes.length]);

  const go = useCallback(
    (n: number) => {
      if (busy.current || n === index || n < 0 || n >= scenes.length) return;
      setSpot(null);
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        setIndex(n);
        return;
      }
      busy.current = true;
      const d = doors.current!;
      const [left, right, label] = [
        d.children[0],
        d.children[1],
        d.children[2],
      ];
      label.querySelector("[data-place]")!.textContent = scenes[n].place;
      label.querySelector("[data-title]")!.textContent = scenes[n].title;
      gsap
        .timeline({
          onComplete: () => {
            setIndex(n);
          },
        })
        .set(d, { visibility: "visible" })
        .to(box.current, { scale: 1.14, duration: 0.9, ease: "power2.in" }, 0)
        .fromTo(
          left,
          { xPercent: -100 },
          { xPercent: 0, duration: 0.8, ease: "power3.inOut" },
          0.1,
        )
        .fromTo(
          right,
          { xPercent: 100 },
          { xPercent: 0, duration: 0.8, ease: "power3.inOut" },
          0.1,
        )
        .fromTo(
          label,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" },
          0.6,
        )
        .to({}, { duration: 0.35 });
    },
    [index, scenes],
  );

  useLayoutEffect(() => {
    if (!busy.current) return;
    const d = doors.current!;
    const [left, right, label] = [d.children[0], d.children[1], d.children[2]];
    gsap
      .timeline({
        onComplete: () => {
          busy.current = false;
          gsap.set(d, { visibility: "hidden" });
        },
      })
      .set(box.current, { scale: 1.14 })
      .to(label, { opacity: 0, y: -12, duration: 0.4, ease: "power2.in" }, 0)
      .to(left, { xPercent: -100, duration: 1, ease: "power3.inOut" }, 0.25)
      .to(right, { xPercent: 100, duration: 1, ease: "power3.inOut" }, 0.25)
      .to(box.current, { scale: 1, duration: 1.8, ease: "power3.out" }, 0.3)
      .fromTo(
        "[data-spot]",
        { scale: 0, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.6,
          ease: "back.out(2)",
          stagger: 0.12,
        },
        0.9,
      );
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLElement &&
        e.target.closest("input, textarea, select")
      )
        return;
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
      if (e.key === "Escape") setSpot(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index]);

  useEffect(() => {
    if (!next) return;
    const img = new window.Image();
    img.src = next.img;
  }, [next]);

  const room = scene.roomSlug ? rooms[scene.roomSlug] : undefined;
  const open = spot !== null ? scene.hotspots[spot] : null;

  return (
    <div className={s.root}>
      <aside className={s.panel} aria-live="polite">
        <div className={s.panelBody} key={scene.id}>
          <p className={s.place}>
            {scene.place}
            <span className="num">
              {index + 1} / {scenes.length}
            </span>
          </p>
          <h1 className={s.title}>{scene.title}</h1>
          <p className={s.text}>{scene.text}</p>
          {room && (
            <p className={s.price}>
              <span className="num">{room.price}</span> {en ? "per night, breakfast included" : "la nuit, petit-déjeuner compris"}
            </p>
          )}
          <div className={s.links}>
            {room && (
              <Link
                href={href(lang, `/reserver?chambre=${scene.roomSlug}`)}
                className="btn btn-light"
              >
                {en ? "Book this room" : "Réserver cette chambre"}
              </Link>
            )}
            {scene.cta && (
              <Link href={href(lang, scene.cta.href)} className="more">
                {scene.cta.label}{" "}
                <span className="arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            )}
          </div>
        </div>
      </aside>

      <div
        ref={stage}
        className={s.stage}
        onPointerMove={look}
        onPointerDown={look}
      >
        <div ref={box} className={s.box}>
          <Image
            key={scene.img}
            src={scene.img}
            alt={`${scene.title}, ${scene.place}`}
            fill
            priority
            sizes="100vw"
            className={s.img}
          />
          {scene.hotspots.map((h, i) => (
            <button
              key={`${scene.id}-${i}`}
              type="button"
              data-spot
              className={s.spot}
              style={{ left: `${h.x}%`, top: `${h.y}%` }}
              aria-expanded={spot === i}
              aria-label={h.title}
              onClick={() => setSpot(spot === i ? null : i)}
            >
              <span className={s.spotRing} aria-hidden="true" />
              <span className={s.spotLabel} aria-hidden="true">
                {h.title}
              </span>
            </button>
          ))}
          {open && (
            <div
              className={s.card}
              role="dialog"
              aria-label={open.title}
              style={{ left: `${open.x}%`, top: `${open.y}%` }}
              data-side={open.x > 60 ? "left" : "right"}
              data-v={open.y > 60 ? "up" : "down"}
            >
              <h2>{open.title}</h2>
              <p>{open.text}</p>
              <button
                type="button"
                onClick={() => setSpot(null)}
                className={s.close}
                aria-label={en ? "Close" : "Fermer"}
              >
                ×
              </button>
            </div>
          )}
        </div>
        <p className={s.hint} aria-hidden="true">
          {en ? "Tap the circles to discover the details" : "Touchez les cercles pour découvrir les détails"}
        </p>
        <div ref={doors} className={s.doors} aria-hidden="true">
          <div className={s.leaf} />
          <div className={s.leaf} />
          <div className={s.doorLabel}>
            <small data-place />
            <strong data-title />
          </div>
        </div>
      </div>

      <div className={s.trail}>
        <button
          type="button"
          className={s.navBtn}
          onClick={() => go(index - 1)}
          disabled={!prev}
          aria-label={prev ? (en ? `Back to: ${prev.title}` : `Revenir à : ${prev.title}`) : en ? "Start of the tour" : "Début de la visite"}
        >
          ←
        </button>
        <nav className={s.track} aria-label={en ? "Tour route" : "Itinéraire de la visite"}>
          <svg
            viewBox="0 0 1000 76"
            preserveAspectRatio="none"
            className={s.trailSvg}
            aria-hidden="true"
          >
            <path d={TRAIL} className={s.trailGhost} />
            <path ref={trail} d={TRAIL} className={s.trailLine} />
            </svg>
          <ol className={s.stops}>
          <li ref={plane} className={s.plane} aria-hidden="true">
            <svg viewBox="-32 -20 58 40" width="26" height="18">
              <path
                fill="currentColor"
                d="M-22,2.5 L-7,2.5 L-15,17 L-9,17 L5,2.5 L17,2.5 C24,2.5 24,-2.5 17,-2.5 L5,-2.5 L-9,-17 L-15,-17 L-7,-2.5 L-22,-2.5 L-26,-9 L-30,-9 L-27,0 L-30,9 L-26,9 Z"
              />
            </svg>
          </li>
            {scenes.map((sc, i) => (
              <li
                key={sc.id}
                style={
                  points[i]
                    ? ({
                        "--x": `${points[i].x}%`,
                        "--y": `${points[i].y}%`,
                      } as React.CSSProperties)
                    : undefined
                }
              >
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={i === index ? "step" : undefined}
                  data-done={i < index}
                >
                  <span className={s.dot} aria-hidden="true" />
                  <span className={s.stopName}>{sc.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
        <div className={s.navNext}>
          {next ? (
            <button
              type="button"
              className={s.nextBtn}
              onClick={() => go(index + 1)}
            >
              <small>
                {index === 0 ? (en ? "Push the door" : "Poussez la porte") : en ? "Next room" : "Pièce suivante"}
              </small>
              <span>
                {next.title} <span aria-hidden="true">→</span>
              </span>
            </button>
          ) : (
            <Link href={href(lang, "/reserver")} className={s.nextBtn}>
              <small>{en ? "End of the tour" : "Fin de la visite"}</small>
              <span>
                {en ? "Book your stay" : "Réserver votre séjour"} <span aria-hidden="true">→</span>
              </span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
