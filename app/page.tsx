import PortfolioApp from "@/src/components/PortfolioApp";
import { getGitHubPortfolioData, readSnapshotFallback } from "@/src/lib/github-service";
import { getSiteUrl } from "@/src/lib/seo";

export const revalidate = 3600;

export default async function HomePage() {
  let initialData = null;
  try {
    initialData = await Promise.race([
      getGitHubPortfolioData({ siteOrigin: getSiteUrl() }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 2800)),
    ]);
  } catch {
    initialData = null;
  }

  if (!initialData) {
    try {
      initialData = await readSnapshotFallback();
    } catch {
      initialData = null;
    }
  }

  return <PortfolioApp initialData={initialData} />;
}
