import { hotel } from "./hotel";

const DAY = 86_400_000;

export function nightsBetween(checkIn: string, checkOut: string) {
  const a = Date.parse(checkIn + "T00:00:00Z");
  const b = Date.parse(checkOut + "T00:00:00Z");
  if (Number.isNaN(a) || Number.isNaN(b)) return 0;
  return Math.round((b - a) / DAY);
}

export function roomQuote(price: number, nights: number) {
  const subtotal = price * nights;
  const discount = nights >= hotel.longStayNights ? Math.round((subtotal * hotel.longStayDiscount) / 100) : 0;
  return { subtotal, discount, total: subtotal - discount };
}

export function tourQuote(prices: number[], people: number) {
  const subtotal = prices.reduce((s, p) => s + p, 0) * people;
  const discount = prices.length >= 2 ? Math.round((subtotal * hotel.packageDiscount) / 100) : 0;
  return { subtotal, discount, total: subtotal - discount };
}

export const todayISO = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Porto-Novo" });

export function isISODate(s: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const t = Date.parse(s + "T00:00:00Z");
  return !Number.isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
}

export function addDays(iso: string, n: number) {
  return new Date(Date.parse(iso + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
}

export function makeRef(prefix: string) {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  for (const b of bytes) s += alphabet[b % alphabet.length];
  return `${prefix}-${s}`;
}

export const frDate = (iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }) =>
  new Date(iso + "T12:00:00Z").toLocaleDateString("fr-FR", { ...opts, timeZone: "UTC" });

export const longDate = (iso: string, lang: "fr" | "en" = "fr") =>
  new Date(iso + "T12:00:00Z").toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
