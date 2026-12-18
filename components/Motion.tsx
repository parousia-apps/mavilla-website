"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  useIso(() => {
    window.scrollTo(0, 0);
    (window as unknown as { __lenis?: Lenis }).__lenis?.scrollTo(0, { immediate: true });
    const mm = gsap.matchMedia();
    const splits: SplitText[] = [];
    let started = false;

    const start = () => {
    if (started) return;
    started = true;
    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", still: "(prefers-reduced-motion: reduce)" },
      (ctx) => {
        const { motion } = ctx.conditions as { motion: boolean };
        const q = <T extends Element = HTMLElement>(s: string) => gsap.utils.toArray<T>(s);

        if (!motion) {
          gsap.set("[data-reveal], [data-reveal-group] > *, [data-split], [data-clip]", { clearProps: "all", opacity: 1 });
          q<SVGPathElement>("[data-wave]").forEach((p) => gsap.set(p, { strokeDasharray: "none" }));
          q<HTMLElement>("[data-count]").forEach((el) => (el.textContent = format(el, Number(el.dataset.count))));
          return;
        }

        q("[data-split]").forEach((el) => {
          const delay = Number(el.dataset.delay || 0);
          const s = SplitText.create(el, {
            type: "lines,words",
            mask: "lines",
            autoSplit: true,
            onSplit(self) {
              gsap.set(el, { opacity: 1 });
              return gsap.from(self.words, {
                yPercent: 115,
                rotate: 4,
                duration: 1.1,
                ease: "expo.out",
                stagger: 0.06,
                delay,
                scrollTrigger: el.dataset.split === "now" ? undefined : { trigger: el, start: "top 88%", once: true },
              });
            },
          });
          splits.push(s);
        });

        q("[data-reveal]").forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: Number(el.dataset.y ?? 40) },
            {
              opacity: 1,
              y: 0,
              duration: 1,
              ease: "power3.out",
              delay: Number(el.dataset.delay || 0),
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
            },
          );
        });

        q("[data-reveal-group]").forEach((group) => {
          gsap.fromTo(
            group.children,
            { opacity: 0, y: 48 },
            {
              opacity: 1,
              y: 0,
              duration: 1,
              ease: "power3.out",
              stagger: 0.12,
              scrollTrigger: { trigger: group, start: "top 85%", once: true },
            },
          );
        });

        q("[data-clip]").forEach((el) => {
          const img = el.querySelector("img");
          gsap.fromTo(
            el,
            { clipPath: "inset(14% 10% 14% 10%)", opacity: 1 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              ease: "none",
              scrollTrigger: { trigger: el, start: "top 95%", end: "top 35%", scrub: true },
            },
          );
          if (img)
            gsap.fromTo(img, { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "bottom top", scrub: true } });
        });

        q("[data-parallax]").forEach((el) => {
          const amt = Number(el.dataset.parallax || 12);
          gsap.fromTo(
            el,
            { yPercent: -amt },
            { yPercent: amt, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });

        q<SVGPathElement>("[data-wave]").forEach((p) => {
          const len = p.getTotalLength();
          gsap.fromTo(
            p,
            { strokeDasharray: len, strokeDashoffset: len },
            {
              strokeDashoffset: 0,
              duration: 1.4,
              ease: "power2.inOut",
              delay: 0.5,
              scrollTrigger: { trigger: p.closest(".wave"), start: "top 90%", once: true },
            },
          );
        });

        q<HTMLElement>("[data-count]").forEach((el) => {
          const target = Number(el.dataset.count);
          const o = { v: 0 };
          el.textContent = format(el, 0);
          gsap.to(o, {
            v: target,
            duration: 2.2,
            ease: "power3.out",
            onUpdate: () => (el.textContent = format(el, o.v)),
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          });
        });

        q<HTMLElement>("[data-hscroll]").forEach((section) => {
          const track = section.querySelector<HTMLElement>("[data-hscroll-track]");
          if (!track || window.innerWidth < 900) return;
          const dist = () => track.scrollWidth - window.innerWidth + 64;
          gsap.to(track, {
            x: () => -dist(),
            ease: "none",
            scrollTrigger: { trigger: section, start: "top top", end: () => "+=" + dist(), scrub: true, pin: true, anticipatePin: 1, invalidateOnRefresh: true },
          });
        });
      },
    );

    requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
    };

    if ((window as unknown as { __curtain?: boolean }).__curtain) window.addEventListener("mavilla:reveal", start, { once: true });
    else start();

    return () => {
      window.removeEventListener("mavilla:reveal", start);
      splits.forEach((s) => s.revert());
      mm.revert();
    };
  }, [pathname]);

  return null;
}

function format(el: HTMLElement, v: number) {
  const d = Number(el.dataset.decimals || 0);
  const s = v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/ | /g, " ");
  return (el.dataset.prefix || "") + s + (el.dataset.suffix || "");
}
