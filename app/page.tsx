import PortfolioApp from "@/src/components/PortfolioApp";
import { getGitHubSummary, readSnapshotFallback } from "@/src/lib/github-service";

export const revalidate = 3600;

export default async function HomePage() {
  let initialData = null;
  try {
    initialData = await readSnapshotFallback();
  } catch {
    initialData = null;
  }

  if (!initialData) {
    try {
      initialData = await Promise.race([
        getGitHubSummary(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 2800)),
      ]);
    } catch {
      initialData = null;
    }
  }

  return <PortfolioApp initialData={initialData} />;
}
