import type { MetadataRoute } from "next";
import { getRooms } from "@/lib/data";
import { href } from "@/lib/i18n";
import { abs } from "@/lib/seo";

export const dynamic = "force-dynamic";

const pages: [string, number][] = [
  ["/", 1],
  ["/chambres", 0.9],
  ["/reserver", 0.9],
  ["/tourisme", 0.8],
  ["/restaurant", 0.7],
  ["/salles", 0.7],
  ["/visite", 0.6],
  ["/contact", 0.6],
  ["/mentions-legales", 0.1],
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rooms = await getRooms().catch(() => []);
  const all: [string, number][] = [...pages, ...rooms.map((r): [string, number] => [`/chambres/${r.slug}`, 0.8])];
  return all.flatMap(([fr, priority]) => {
    const languages = { fr: abs(fr), en: abs(href("en", fr)), "x-default": abs(fr) };
    return [
      { url: abs(fr), priority, alternates: { languages } },
      { url: abs(href("en", fr)), priority: Math.round(priority * 8) / 10, alternates: { languages } },
    ];
  });
}
