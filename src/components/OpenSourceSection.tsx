import React from "react";
import { ArrowUpRight, GitPullRequest, Github } from "lucide-react";
import content from "@/src/content/content.json";
import { SAI_PULL_REQUESTS, SAI_REPOSITORY } from "@/src/lib/rubric-data";
import type { GitHubPayload, MergedPullRequest } from "@/src/types/portfolio";
import ContributionHeatmap from "./ContributionHeatmap";
import Reveal from "./Reveal";
import SaiPrLedger from "./SaiPrLedger";
import SectionHeader from "./SectionHeader";

interface OpenSourceSectionProps {
  payload: GitHubPayload | null;
}

const VERIFIED_EXTERNAL_MERGED_PR: MergedPullRequest = {
  title: "feat: working 3-pane workstation dashboard",
  url: "https://github.com/parvshah8002-design/Blue10.1/pull/1",
  repoNameWithOwner: "parvshah8002-design/Blue10.1",
  repoUrl: "https://github.com/parvshah8002-design/Blue10.1",
  mergedAt: "2026-10-24T16:33:34Z",
};

function formatDate(iso: string): string {
  const date = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatExternalPrHeading(pr: MergedPullRequest): string {
  const shortRepo = pr.repoNameWithOwner.split("/").pop() || pr.repoNameWithOwner;
  const numMatch = pr.url.match(/\/pull\/(\d+)(?:\/|$)/);
  if (numMatch) {
    return `${shortRepo} PR #${numMatch[1]}`;
  }
  return shortRepo;
}

export default function OpenSourceSection({ payload }: OpenSourceSectionProps) {
  const merged = payload?.mergedPRs.items[0] ?? VERIFIED_EXTERNAL_MERGED_PR;
  const mergedCount = Math.max(payload?.mergedPRs.totalCount ?? 0, merged ? 1 : 0);
  const submittedCount = SAI_PULL_REQUESTS.filter((pr) => pr.status === "Submitted").length;

  return (
    <section id="open-source" className="section">
      <div className="site-wrap">
        <SectionHeader
          index="03"
          label="Open Source"
          title={content.openSource.heading}
          intro={content.openSource.subtitle}
          aside={
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="pill pill-open">
                <span className="status-dot" aria-hidden="true" />
                {submittedCount} submitted
              </span>
              <span className="pill pill-merged">
                <span className="status-dot" aria-hidden="true" />
                {mergedCount} merged
              </span>
              <a
                href={SAI_REPOSITORY.authorPrsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link text-[length:var(--text-small)]"
              >
                Verify on GitHub
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          }
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SaiPrLedger
              repoName={SAI_REPOSITORY.name}
              pullRequests={SAI_PULL_REQUESTS}
            />
          </div>

          <div className="lg:col-span-5">
            <Reveal>
              <div className="card p-5">
                {payload ? (
                  <ContributionHeatmap
                    weeks={payload.contributions.weeks}
                    total={payload.contributions.totalContributions}
                  />
                ) : (
                  <p className="small-copy">Contribution data is unavailable right now.</p>
                )}
                {payload ? (
                  <p className="mt-4 border-t border-[var(--border)] pt-3 font-body text-[length:var(--text-small)] font-medium text-[var(--text-muted)]">
                    <span className="mono-data text-[var(--text-secondary)]">
                      {payload.contributions.totalContributions}
                    </span>{" "}
                    contributions, as of{" "}
                    <time
                      dateTime={payload.fetchedAt}
                      className="mono-data text-[var(--text-secondary)]"
                    >
                      {formatDate(payload.fetchedAt)}
                    </time>
                    {" · "}GitHub snapshot
                  </p>
                ) : null}
              </div>
            </Reveal>

            <div className="card-interactive mt-4 p-5" data-cursor="view">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="type-mono-label text-[var(--accent-text)]">
                  Merged external contribution
                </p>
                {merged ? (
                  <span className="pill pill-merged">
                    <span className="status-dot" aria-hidden="true" />
                    Merged <time dateTime={merged.mergedAt}>{formatDate(merged.mergedAt)}</time>
                  </span>
                ) : null}
              </div>
              {merged ? (
                <a
                  href={merged.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group mt-3 block"
                >
                  <p className="font-body text-[length:var(--text-body)] font-semibold leading-[1.35] text-[var(--text)] transition-colors group-hover:text-[var(--accent-text)]">
                    {formatExternalPrHeading(merged)} · {merged.title}
                  </p>
                  <p className="small-copy mt-1.5">
                    {merged.repoNameWithOwner} · Merged{" "}
                    <time
                      dateTime={merged.mergedAt}
                      className="mono-data text-[var(--text-secondary)]"
                    >
                      {formatDate(merged.mergedAt)}
                    </time>
                  </p>
                  <span className="link mt-3 text-[length:var(--text-small)]">
                    <GitPullRequest className="h-3.5 w-3.5 text-[var(--success)]" aria-hidden="true" />
                    View pull request
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </a>
              ) : (
                <p className="small-copy mt-3">
                  {content.openSource.zeroStateTitle}. {content.openSource.zeroStateBody}
                </p>
              )}
            </div>

            <a
              href={SAI_REPOSITORY.forkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="card-interactive mt-4 flex items-center justify-between gap-2 px-4 py-3 font-body text-[length:var(--text-small)] font-medium text-[var(--text-secondary)] hover:text-[var(--text)]"
              data-cursor="view"
            >
              <span className="flex items-center gap-2">
                <Github className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                Fork · {SAI_REPOSITORY.forkName}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
