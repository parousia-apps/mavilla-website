export type Lang = "fr" | "en";

const frToEn: Record<string, string> = {
  chambres: "rooms",
  salles: "venues",
  tourisme: "tours",
  visite: "virtual-tour",
  reserver: "book",
  "mentions-legales": "legal",
};
const enToFr = Object.fromEntries(Object.entries(frToEn).map(([f, e]) => [e, f]));

export const langOf = (pathname: string): Lang => (pathname === "/en" || pathname.startsWith("/en/") ? "en" : "fr");

export function toFrPath(pathname: string) {
  if (langOf(pathname) === "fr") return pathname;
  const parts = pathname.slice(3).split("/").slice(1);
  if (!parts[0]) return "/";
  parts[0] = enToFr[parts[0]] ?? parts[0];
  return "/" + parts.join("/");
}

export function href(lang: Lang, frPath: string) {
  if (lang === "fr") return frPath;
  const [path, hash = ""] = frPath.split("#");
  const [p, query = ""] = path.split("?");
  const [first = "", ...rest] = p.replace(/^\//, "").split("/");
  const seg = frToEn[first] ?? first;
  const out = "/en" + (seg ? "/" + [seg, ...rest].join("/") : "");
  return out + (query ? "?" + query : "") + (hash ? "#" + hash : "");
}

export const switchLang = (pathname: string) => (langOf(pathname) === "en" ? toFrPath(pathname) || "/" : href("en", pathname));

export const locale = (lang: Lang) => (lang === "en" ? "en-GB" : "fr-FR");
