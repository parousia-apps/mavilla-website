"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { langOf } from "@/lib/i18n";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import LogoMark, { PLANE_ARC } from "./LogoMark";
import styles from "./PageLoader.module.css";

gsap.registerPlugin(MotionPathPlugin);

type W = Window & { __curtain?: boolean };
const MIN_SHOW = 1100;

export default function PageLoader() {
  const router = useRouter();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const shownAt = useRef(0);
  const busy = useRef(false);
  const first = useRef(true);

  useEffect(() => {
    const el = root.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const q = (s: string) => el.querySelectorAll<SVGElement>(s);
    const drawLogo = () => {
      const tl = gsap.timeline();
      const ring = el.querySelector<SVGCircleElement>("[data-ring]")!;
      const arc = el.querySelector<SVGPathElement>("[data-arc]")!;
      const base = el.querySelector<SVGPathElement>("[data-base]")!;
      const rl = ring.getTotalLength();
      const al = arc.getTotalLength();
      const bl = base.getTotalLength();
      gsap.set(ring, { strokeDasharray: rl, strokeDashoffset: rl, rotate: -90, transformOrigin: "50% 50%" });
      gsap.set(arc, { strokeDasharray: al, strokeDashoffset: al });
      gsap.set(base, { strokeDasharray: bl, strokeDashoffset: bl });
      gsap.set(q("[data-towers] line"), { scaleY: 0, transformOrigin: "50% 100%" });
      gsap.set(q("[data-name], [data-sub]"), { opacity: 0, y: 24 });
      gsap.set(q("[data-plane]"), { opacity: 0 });
      tl.to(ring, { strokeDashoffset: 0, duration: 0.9, ease: "power3.inOut" }, 0)
        .to(base, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" }, 0.15)
        .to(q("[data-towers] line"), { scaleY: 1, duration: 0.6, ease: "expo.out", stagger: { each: 0.03, from: "center" } }, 0.2)
        .to(arc, { strokeDashoffset: 0, duration: 0.6, ease: "power2.inOut" }, 0.35)
        .set(q("[data-plane]"), { opacity: 1 }, 0.35)
        .to(q("[data-plane]"), { duration: 0.6, ease: "power2.inOut", motionPath: { path: PLANE_ARC, autoRotate: true, alignOrigin: [0.5, 0.5] } }, 0.35)
        .to(q("[data-name]"), { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.45)
        .to(q("[data-sub]"), { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }, 0.55);
      return tl;
    };

    const cover = () =>
      gsap
        .timeline()
        .set(el, { visibility: "visible", clipPath: "inset(100% 0% 0% 0%)" })
        .set(el.querySelector("[data-logo]"), { opacity: 1, y: 0 })
        .to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55, ease: "power4.inOut" })
        .add(drawLogo(), 0.25);

    const reveal = () => {
      (window as W).__curtain = false;
      document.documentElement.classList.remove("splash");
      window.dispatchEvent(new Event("mavilla:reveal"));
      gsap
        .timeline({ onComplete: () => { gsap.set(el, { visibility: "hidden" }); busy.current = false; } })
        .to(el.querySelector("[data-logo]"), { opacity: 0, y: -30, duration: 0.35, ease: "power2.in" })
        .to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.7, ease: "power4.inOut" }, 0.15);
    };

    (el as HTMLDivElement & { __reveal?: () => void }).__reveal = () => {
      const wait = Math.max(0, MIN_SHOW - (performance.now() - shownAt.current));
      setTimeout(reveal, wait);
    };

    if (first.current && document.documentElement.classList.contains("splash")) {
      shownAt.current = performance.now() - 300;
      gsap.set(el, { visibility: "visible", clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set(el.firstElementChild, { opacity: 1 });
      drawLogo();
      setTimeout(reveal, MIN_SHOW + 300);
      try { sessionStorage.setItem("mavilla-splash", "1"); } catch {}
    }
    first.current = false;

    const onClick = (e: MouseEvent) => {
      if (reduce || busy.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname || url.pathname.startsWith("/admin")) return;
      e.preventDefault();
      // changer de langue recharge la page : le routeur garderait sinon les mises en page de l'autre langue en cache
      if (langOf(url.pathname) !== langOf(location.pathname)) {
        busy.current = true;
        cover().eventCallback("onComplete", () => location.assign(url.pathname + (a.hasAttribute("hreflang") ? location.search : url.search) + url.hash));
        return;
      }
      busy.current = true;
      (window as W).__curtain = true;
      shownAt.current = performance.now();
      router.prefetch(url.pathname + url.search);
      cover().eventCallback("onComplete", () => router.push(url.pathname + url.search + url.hash));
      setTimeout(() => busy.current && reveal(), 8000);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  useEffect(() => {
    const el = root.current as (HTMLDivElement & { __reveal?: () => void }) | null;
    if (busy.current) el?.__reveal?.();
  }, [pathname]);

  return (
    <div ref={root} className={styles.loader} aria-hidden="true">
      <div className={styles.logo}>
        <LogoMark />
      </div>
    </div>
  );
}
