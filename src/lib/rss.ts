import { SITE_CONFIG } from "../config";
import type { ProjectCardModel } from "../types/portfolio";

export function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function toRfc2822Date(isoDate: string | null | undefined, fallbackDate: Date): string {
  if (isoDate) {
    const parsed = new Date(isoDate);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toUTCString();
    }
  }
  return fallbackDate.toUTCString();
}

export interface BuildRssOptions {
  projects: ProjectCardModel[];
  siteUrl: string;
  generatedAt?: string;
}

export function buildProjectsRssXml({
  projects,
  siteUrl,
  generatedAt,
}: BuildRssOptions): string {
  const baseUrl = siteUrl.replace(/\/+$/, "");
  const feedUrl = `${baseUrl}${SITE_CONFIG.rssPath}`;
  const buildDate = generatedAt ? new Date(generatedAt) : new Date();
  const safeBuildDate = Number.isNaN(buildDate.getTime()) ? new Date() : buildDate;

  const ordered = [...projects].sort((a, b) => {
    const tA = new Date(a.latestCommitDate || a.pushedAt).getTime() || 0;
    const tB = new Date(b.latestCommitDate || b.pushedAt).getTime() || 0;
    return tB - tA;
  });

  const itemsXml = ordered
    .map((project) => {
      const link = project.liveUrl || project.url;
      const timestamp = project.latestCommitDate || project.pushedAt;
      const pubDate = toRfc2822Date(timestamp, safeBuildDate);
      const guid = `${project.url}#${timestamp || project.id}`;
      const commitLine = project.latestCommitMessage
        ? ` Latest commit: ${project.latestCommitMessage}.`
        : "";
      const langLine = project.primaryLanguage?.name
        ? ` Primary language: ${project.primaryLanguage.name}.`
        : "";
      const description = `${project.pitch}${langLine}${commitLine} Source: ${project.url}`;

      const categories = [
        project.category,
        ...(project.primaryLanguage?.name ? [project.primaryLanguage.name] : []),
      ];

      const categoryTags = categories
        .map((cat) => `      <category>${escapeXml(cat)}</category>`)
        .join("\n");

      return [
        "    <item>",
        `      <title>${escapeXml(project.title)} — ${escapeXml(project.category)}</title>`,
        `      <link>${escapeXml(link)}</link>`,
        `      <guid isPermaLink="false">${escapeXml(guid)}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <description>${escapeXml(description)}</description>`,
        categoryTags,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(SITE_CONFIG.fullName)} — Recent GitHub Project Updates</title>`,
    `    <link>${escapeXml(baseUrl)}/</link>`,
    `    <description>${escapeXml(
      "Recent GitHub repository updates, shipped tools, and engineering projects by Heet Mehta (1st-year B.Tech CS AI/ML, Pune, India)."
    )}</description>`,
    "    <language>en-us</language>",
    `    <lastBuildDate>${safeBuildDate.toUTCString()}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    itemsXml,
    "  </channel>",
    "</rss>",
    "",
  ].join("\n");
}
