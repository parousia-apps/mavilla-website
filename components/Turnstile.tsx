"use client";

import { useEffect, useRef } from "react";

type TS = {
  render: (el: HTMLElement, o: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};
declare global {
  interface Window { turnstile?: TS }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

function load() {
  return new Promise<TS>((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    let s = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
    if (!s) {
      s = document.createElement("script");
      s.src = SRC;
      s.async = true;
      document.head.appendChild(s);
    }
    s.addEventListener("load", () => (window.turnstile ? resolve(window.turnstile) : reject()), { once: true });
    s.addEventListener("error", () => reject(), { once: true });
  });
}

export default function Turnstile({ reset }: { reset?: unknown }) {
  const box = useRef<HTMLDivElement>(null);
  const id = useRef<string | null>(null);

  useEffect(() => {
    if (!SITE_KEY) return;
    let alive = true;
    load()
      .then((ts) => {
        if (alive && box.current && !id.current) id.current = ts.render(box.current, { sitekey: SITE_KEY, theme: "light", size: box.current.offsetWidth < 300 ? "compact" : "flexible", language: /^\/en(\/|$)/.test(location.pathname) ? "en" : "fr" });
      })
      .catch(() => {});
    return () => {
      alive = false;
      if (id.current) window.turnstile?.remove(id.current);
      id.current = null;
    };
  }, []);

  useEffect(() => {
    if (id.current) window.turnstile?.reset(id.current);
  }, [reset]);

  if (!SITE_KEY) return null;
  return <div ref={box} style={{ minHeight: 65 }} />;
}
