import type { MetadataRoute } from "next";
import { getAllCaseStudySlugs } from "@/src/lib/case-studies";
import { buildCanonicalUrl, getSiteUrl } from "@/src/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const caseStudyEntries: MetadataRoute.Sitemap = getAllCaseStudySlugs().map((slug) => ({
    url: buildCanonicalUrl(`/projects/${slug}`, siteUrl),
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  return [
    {
      url: buildCanonicalUrl("/", siteUrl),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...caseStudyEntries,
  ];
}
