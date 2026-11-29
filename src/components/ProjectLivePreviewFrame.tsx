"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Code2, Globe } from "lucide-react";
import {
  computeIframeScale,
  IFRAME_VIEWPORT_HEIGHT,
  IFRAME_VIEWPORT_WIDTH,
  LIVE_PREVIEW_TIMEOUT_MS,
  resolvePreviewTier,
} from "@/src/lib/live-preview";
import type { ProjectCardModel } from "@/src/types/portfolio";

interface ProjectLivePreviewFrameProps {
  project: ProjectCardModel;
  /** Disable iframe mounting (e.g. when the detail drawer owns the single active iframe). */
  allowIframe?: boolean;
  /** Optional external image-error flag shared across views. */
  imageFailed?: boolean;
  onImageError?: (projectId: string) => void;
  /** Test ID prefix for deterministic checks. */
  testIdPrefix?: string;
}

function formatHostname(url: string | null): string {
  if (!url) return "";
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export default function ProjectLivePreviewFrame({
  project,
  allowIframe = false,
  imageFailed = false,
  onImageError,
  testIdPrefix = "preview",
}: ProjectLivePreviewFrameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(460);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeTimedOut, setIframeTimedOut] = useState(false);

  const effectiveTier = useMemo(
    () =>
      resolvePreviewTier(
        {
          liveUrl: project.liveUrl,
          previewIframe: allowIframe && project.previewIframe,
          image: project.image,
          screenshotAvailable: project.screenshotAvailable,
        },
        {
          iframeFailed: iframeTimedOut,
          imageFailed,
        }
      ),
    [
      project.liveUrl,
      project.previewIframe,
      project.image,
      project.screenshotAvailable,
      allowIframe,
      iframeTimedOut,
      imageFailed,
    ]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect?.width;
      if (typeof width === "number" && width > 0) {
        setContainerWidth((prev) => (Math.abs(prev - width) > 1 ? width : prev));
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, [effectiveTier]);

  useEffect(() => {
    if (effectiveTier !== "iframe" || iframeLoaded) return;

    const timer = setTimeout(() => {
      setIframeTimedOut(true);
    }, LIVE_PREVIEW_TIMEOUT_MS);

    return () => clearTimeout(timer);
  }, [effectiveTier, iframeLoaded, project.id]);

  const scale = computeIframeScale(containerWidth, IFRAME_VIEWPORT_WIDTH);
  const hostname = formatHostname(project.liveUrl);

  if (effectiveTier === "iframe" && project.liveUrl) {
    return (
      <div
        ref={containerRef}
        data-testid={`${testIdPrefix}-tier-iframe`}
        data-preview-tier="iframe"
        className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)]"
      >
        <iframe
          src={project.liveUrl}
          title={`${project.title} live preview`}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin allow-forms"
          referrerPolicy="no-referrer"
          tabIndex={-1}
          onLoad={() => setIframeLoaded(true)}
          onError={() => setIframeTimedOut(true)}
          style={{
            width: `${IFRAME_VIEWPORT_WIDTH}px`,
            height: `${IFRAME_VIEWPORT_HEIGHT}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
          className={`pointer-events-none absolute top-0 left-0 border-0 bg-[var(--bg)] transition-opacity duration-300 ${
            iframeLoaded ? "opacity-100" : "opacity-0"
          }`}
        />

        {!iframeLoaded && project.image && !imageFailed && (
          <Image
            src={project.image}
            alt={`${project.title} preview`}
            fill
            sizes="(max-width: 1024px) 100vw, 520px"
            referrerPolicy="no-referrer"
            onError={() => onImageError?.(project.id)}
            className="object-cover"
          />
        )}

        <div className="pointer-events-none absolute right-2.5 bottom-2.5 flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 text-[11px] text-[var(--text)]">
          <Globe className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
          <span className="font-mono-data truncate max-w-[200px]">{hostname}</span>
        </div>
      </div>
    );
  }

  if (effectiveTier === "screenshot" && project.image) {
    return (
      <div
        data-testid={`${testIdPrefix}-tier-screenshot`}
        data-preview-tier="screenshot"
        className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--surface-2)]"
      >
        <Image
          src={project.image}
          alt={`${project.title} architecture and interface preview`}
          fill
          sizes="(max-width: 1024px) 100vw, 520px"
          referrerPolicy="no-referrer"
          onError={() => onImageError?.(project.id)}
          className="object-cover"
        />
      </div>
    );
  }

  // Branded architectural repository preview fallback (never displays "Screenshot coming")
  return (
    <div
      data-testid={`${testIdPrefix}-tier-metadata`}
      data-preview-tier="metadata"
      className="flex aspect-[4/3] w-full flex-col justify-between rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg)] p-6"
    >
      <div className="flex items-center justify-between font-mono-data text-[11px] uppercase tracking-[0.16em] text-[var(--text-muted)]">
        <span>{project.category}</span>
        <span className="text-[var(--accent)]">
          {project.primaryLanguage?.name || "GitHub Repo"}
        </span>
      </div>

      <div>
        <Code2 className="mb-3 h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
        <p className="font-display text-2xl font-bold tracking-tight text-[var(--text)]">
          {project.title}
        </p>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
          {project.pitch}
        </p>
      </div>

      <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 font-mono-data text-[11px] text-[var(--text-muted)]">
        <span className="truncate">{hostname || `github.com/heetwave16/${project.repoName}`}</span>
        <span className="text-[var(--accent)]">SOURCE</span>
      </div>
    </div>
  );
}
