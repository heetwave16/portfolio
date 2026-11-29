import type { MetadataRoute } from "next";
import { buildCanonicalUrl, getSiteUrl } from "@/src/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/projects/", "/og/", "/rss.xml"],
        disallow: ["/api/github", "/lab"],
      },
    ],
    sitemap: buildCanonicalUrl("/sitemap.xml", siteUrl),
    host: siteUrl,
  };
}
