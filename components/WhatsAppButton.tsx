"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { langOf } from "@/lib/i18n";

const AVOID = "form[data-booking-bar] button[type=submit], main form button[type=submit]";

export default function WhatsAppButton({ href }: { href: string }) {
  const path = usePathname();
  const self = useRef<HTMLAnchorElement>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const targets = [...document.querySelectorAll<HTMLElement>(AVOID)];
    if (!targets.length) {
      setHidden(false);
      return;
    }
    const visible = new Set<Element>();
    let io: IntersectionObserver | undefined;
    const watch = () => {
      io?.disconnect();
      const band = (self.current?.offsetHeight ?? 56) + 32;
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
          setHidden(visible.size > 0);
        },
        { rootMargin: `-${Math.max(0, innerHeight - band)}px 0px 0px 0px` },
      );
      visible.clear();
      targets.forEach((t) => io!.observe(t));
    };
    watch();
    addEventListener("resize", watch);
    return () => {
      io?.disconnect();
      removeEventListener("resize", watch);
    };
  }, [path]);

  return (
    <a
      ref={self}
      className="wa"
      data-hidden={hidden || undefined}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={langOf(path) === "en" ? "Message the hotel on WhatsApp" : "Écrire à l’hôtel sur WhatsApp"}
      tabIndex={hidden ? -1 : undefined}
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
      </svg>
    </a>
  );
}
