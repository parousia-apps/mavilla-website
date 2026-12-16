"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function WordCycle({ words, interval = 2600 }: { words: string[]; interval?: number }) {
  const [i, setI] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      const el = ref.current;
      if (!el) return;
      gsap.to(el, {
        yPercent: -110,
        opacity: 0,
        duration: 0.45,
        ease: "power3.in",
        onComplete: () => {
          setI((n) => (n + 1) % words.length);
          gsap.fromTo(el, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7, ease: "expo.out" });
        },
      });
    }, interval);
    return () => clearInterval(id);
  }, [words.length, interval]);

  return (
    <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", paddingBottom: "0.08em" }}>
      <span ref={ref} style={{ display: "inline-block" }} aria-live="off">
        {words[i]}
      </span>
    </span>
  );
}
