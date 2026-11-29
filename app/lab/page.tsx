import type { Metadata } from "next";
import LabWorkbenchClient from "@/src/components/LabWorkbenchClient";
import { readSnapshotFallback } from "@/src/lib/github-service";

export const metadata: Metadata = {
  title: "Repository Inspector Lab — Heet Mehta",
  description: "Unlinked experimental repository inspector workbench.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function LabPage() {
  let data = null;
  try {
    data = await readSnapshotFallback();
  } catch {
    data = null;
  }

  return <LabWorkbenchClient initialData={data} />;
}
