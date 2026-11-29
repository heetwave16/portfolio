import dns from "node:dns/promises";
import fs from "node:fs/promises";
import path from "node:path";
import {
  isFramingAllowedByHeaders,
  isGitHubHost,
  isPrivateIpAddress,
  isSafeHttpsUrl,
  type LivePreviewCheck,
} from "./live-preview";

const PROBE_TIMEOUT_MS = 5000;

async function resolvesToPublicIp(hostname: string): Promise<boolean> {
  if (isPrivateIpAddress(hostname)) return false;
  try {
    const records = await dns.lookup(hostname, { all: true });
    if (!records || records.length === 0) return false;
    return records.every((rec) => !isPrivateIpAddress(rec.address));
  } catch {
    return false;
  }
}

async function fetchStatusAndHeaders(
  url: string,
  method: "HEAD" | "GET"
): Promise<{ status: number; finalUrl: string; xFrameOptions: string | null; csp: string | null }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method,
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "heet-portfolio-preview-check/1.0",
        Accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.8",
      },
      cache: "no-store",
    });

    const xFrameOptions = res.headers.get("x-frame-options");
    const csp = res.headers.get("content-security-policy");
    const finalUrl = res.url || url;

    // Cancel body immediately so we never download full pages
    if (res.body) {
      await res.body.cancel().catch(() => {});
    }

    return {
      status: res.status,
      finalUrl,
      xFrameOptions,
      csp,
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Server-side probe for a repository's resolved live URL:
 * - HTTPS only, no private IPs (checked both syntactically and via DNS lookup)
 * - Never marks github.com as embeddable
 * - 5s timeout, requires HTTP 200
 * - Rejects embeddability when X-Frame-Options or CSP frame-ancestors excludes siteOrigin
 */
export async function probeLiveUrl(
  rawUrl: string,
  siteOrigin?: string | null
): Promise<LivePreviewCheck> {
  const checkedAt = new Date().toISOString();
  const trimmed = rawUrl.trim();

  if (!isSafeHttpsUrl(trimmed) || isGitHubHost(trimmed)) {
    return {
      liveUrl: trimmed,
      status: null,
      embeddable: false,
      checkedAt,
    };
  }

  let hostname: string;
  try {
    hostname = new URL(trimmed).hostname;
  } catch {
    return {
      liveUrl: trimmed,
      status: null,
      embeddable: false,
      checkedAt,
    };
  }

  const publicDns = await resolvesToPublicIp(hostname);
  if (!publicDns) {
    return {
      liveUrl: trimmed,
      status: null,
      embeddable: false,
      checkedAt,
    };
  }

  try {
    let result = await fetchStatusAndHeaders(trimmed, "HEAD");
    // Some servers reject HEAD with 403/405/501; verify with lightweight GET
    if (result.status === 405 || result.status === 403 || result.status === 501) {
      result = await fetchStatusAndHeaders(trimmed, "GET");
    }

    // Re-validate redirect target safety
    const finalSafe =
      isSafeHttpsUrl(result.finalUrl) &&
      !isGitHubHost(result.finalUrl) &&
      (await resolvesToPublicIp(new URL(result.finalUrl).hostname));

    const framingOk =
      finalSafe &&
      result.status === 200 &&
      isFramingAllowedByHeaders(
        {
          xFrameOptions: result.xFrameOptions,
          contentSecurityPolicy: result.csp,
        },
        siteOrigin
      );

    return {
      liveUrl: trimmed,
      status: result.status,
      embeddable: framingOk,
      checkedAt,
    };
  } catch {
    return {
      liveUrl: trimmed,
      status: null,
      embeddable: false,
      checkedAt,
    };
  }
}

export async function checkLocalScreenshotExists(
  repoName: string,
  overrideImage?: string | null
): Promise<boolean> {
  const imagePath = overrideImage || `/img/projects/${repoName}.webp`;
  if (/^https?:\/\//i.test(imagePath)) {
    return true;
  }
  const normalized = imagePath.startsWith("/") ? imagePath.slice(1) : imagePath;
  const fullPath = path.join(process.cwd(), "public", normalized);
  try {
    await fs.access(fullPath);
    return true;
  } catch {
    return false;
  }
}
