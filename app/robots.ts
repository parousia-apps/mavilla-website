import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/en/admin", "/reserver/confirmation", "/en/book/confirmation"] }],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
