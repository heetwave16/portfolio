import { NextResponse } from "next/server";
import reposConfigRaw from "@/src/content/repos.config.json";
import { getGitHubPortfolioData, readSnapshotFallback } from "@/src/lib/github-service";
import { buildProjectModels } from "@/src/lib/github-transform";
import { buildProjectsRssXml } from "@/src/lib/rss";
import { getSiteUrl } from "@/src/lib/seo";
import type { ReposConfig } from "@/src/types/portfolio";

export const revalidate = 3600;

const reposConfig = reposConfigRaw as ReposConfig;

export async function GET() {
  const siteUrl = getSiteUrl();

  let payload = null;
  try {
    payload = await Promise.race([
      getGitHubPortfolioData({ siteOrigin: siteUrl }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 2800)),
    ]);
  } catch {
    payload = null;
  }

  if (!payload) {
    payload = await readSnapshotFallback();
  }

  const projects = buildProjectModels(payload.repos, reposConfig);
  const xml = buildProjectsRssXml({
    projects,
    siteUrl,
    generatedAt: payload.fetchedAt,
  });

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
