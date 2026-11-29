export interface LivePreviewCheck {
  liveUrl: string;
  status: number | null;
  embeddable: boolean;
  checkedAt: string;
}

export type PreviewTier = "iframe" | "screenshot" | "metadata";

export const IFRAME_VIEWPORT_WIDTH = 1280;
export const IFRAME_VIEWPORT_HEIGHT = 800;
export const LIVE_PREVIEW_INTENT_MS = 250;
export const LIVE_PREVIEW_TIMEOUT_MS = 6000;

/**
 * Checks if an IPv4 or IPv6 literal belongs to loopback, link-local, or private space.
 */
export function isPrivateIpAddress(rawIp: string): boolean {
  const ip = rawIp.trim().replace(/^\[|\]$/g, "").toLowerCase();
  if (!ip) return true;

  // IPv4-mapped IPv6 (e.g. ::ffff:127.0.0.1)
  if (ip.startsWith("::ffff:")) {
    return isPrivateIpAddress(ip.slice(7));
  }

  // IPv4
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) {
    const parts = ip.split(".").map(Number);
    if (parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
    const [a, b] = parts;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
    if (a >= 224) return true; // multicast/reserved
    return false;
  }

  // IPv6
  if (ip.includes(":")) {
    if (ip === "::" || ip === "::1") return true;
    if (ip.startsWith("fc") || ip.startsWith("fd")) return true; // ULA fc00::/7
    if (/^fe[89ab]/.test(ip)) return true; // link-local fe80::/10
    if (ip.startsWith("ff")) return true; // multicast
    return false;
  }

  return false;
}

/**
 * Validates that a URL is strictly HTTPS and does not target localhost, private IPs, or local domains.
 */
export function isSafeHttpsUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl || typeof rawUrl !== "string") return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }

  if (parsed.protocol !== "https:") return false;
  if (parsed.username || parsed.password) return false;

  const host = parsed.hostname.toLowerCase();
  if (!host) return false;
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return false;
  }

  if (isPrivateIpAddress(host)) return false;

  // Reject single-label hostnames (e.g. intranet names like https://metadata)
  if (!host.includes(".") && !host.includes(":")) return false;

  return true;
}

/**
 * Never iframe github.com or any subdomain of github.com.
 */
export function isGitHubHost(rawUrl: string | null | undefined): boolean {
  if (!rawUrl) return false;
  try {
    const host = new URL(rawUrl.trim()).hostname.toLowerCase();
    return host === "github.com" || host.endsWith(".github.com");
  } catch {
    return rawUrl.toLowerCase().includes("github.com");
  }
}

/**
 * Resolves a repository's live URL. First valid hit wins:
 * 1. overrides[repo].liveUrl
 * 2. repo.homepageUrl
 * 3. Production deployment environmentUrl (GraphQL deployments)
 */
export function resolveRepoLiveUrl(inputs: {
  overrideLiveUrl?: string | null;
  homepageUrl?: string | null;
  productionDeploymentUrl?: string | null;
}): string | null {
  const candidates = [
    inputs.overrideLiveUrl,
    inputs.homepageUrl,
    inputs.productionDeploymentUrl,
  ];

  for (const candidate of candidates) {
    if (!candidate || typeof candidate !== "string") continue;
    const trimmed = candidate.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.toString();
      }
    } catch {
      // Skip malformed URLs
    }
  }
  return null;
}

function normalizeOrigin(raw: string | null | undefined): URL | null {
  if (!raw) return null;
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}

function matchesCspSource(token: string, siteUrl: URL | null): boolean {
  const cleaned = token.trim().toLowerCase();
  if (!cleaned) return false;
  if (cleaned === "*") return true;
  if (cleaned === "'none'") return false;
  if (cleaned === "https:") {
    return !siteUrl || siteUrl.protocol === "https:";
  }
  if (cleaned === "http:") {
    return Boolean(siteUrl && siteUrl.protocol === "http:");
  }
  if (cleaned === "'self'") {
    return false;
  }

  if (!siteUrl) return false;

  // Scheme + host expression (e.g. https://*.vercel.app or https://heet.dev)
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//.test(cleaned);
  const pattern = hasScheme ? cleaned : `${siteUrl.protocol}//${cleaned}`;

  const wildcardMatch = pattern.match(/^([a-z][a-z0-9+.-]*):\/\/\*\.([^/:]+)(?::(\d+|\*))?\/?$/);
  if (wildcardMatch) {
    const [, scheme, suffix, port] = wildcardMatch;
    if (`${scheme}:` !== siteUrl.protocol) return false;
    if (port && port !== "*" && (siteUrl.port || "") !== port) return false;
    const host = siteUrl.hostname.toLowerCase();
    return host.endsWith(`.${suffix}`) && host.length > suffix.length + 1;
  }

  try {
    const allowedUrl = new URL(pattern);
    if (allowedUrl.protocol !== siteUrl.protocol) return false;
    if (allowedUrl.hostname.toLowerCase() !== siteUrl.hostname.toLowerCase()) return false;
    if (allowedUrl.port && allowedUrl.port !== siteUrl.port) return false;
    return true;
  } catch {
    return false;
  }
}

/**
 * Evaluates X-Frame-Options and CSP frame-ancestors headers to determine if a URL
 * can be embedded in an iframe on `siteOrigin`.
 */
export function isFramingAllowedByHeaders(
  headers: {
    xFrameOptions?: string | null;
    contentSecurityPolicy?: string | null;
  },
  siteOrigin?: string | null
): boolean {
  const siteUrl = normalizeOrigin(siteOrigin);
  const cspRaw = headers.contentSecurityPolicy?.trim();

  // Per CSP spec, frame-ancestors supersedes X-Frame-Options when present.
  // Multiple CSP headers may be concatenated with commas.
  if (cspRaw) {
    const policies = cspRaw.split(",");
    let sawFrameAncestors = false;

    for (const policy of policies) {
      const directives = policy.split(";").map((d) => d.trim());
      for (const directive of directives) {
        if (!directive) continue;
        const tokens = directive.split(/\s+/);
        if (tokens[0]?.toLowerCase() !== "frame-ancestors") continue;
        sawFrameAncestors = true;
        const sources = tokens.slice(1);
        if (sources.length === 0) return false;
        const allowedByThisPolicy = sources.some((src) => matchesCspSource(src, siteUrl));
        if (!allowedByThisPolicy) return false;
      }
    }

    if (sawFrameAncestors) {
      return true;
    }
  }

  const xfoRaw = headers.xFrameOptions?.trim();
  if (xfoRaw) {
    const directives = xfoRaw
      .split(",")
      .map((v) => v.trim().toUpperCase())
      .filter(Boolean);

    for (const value of directives) {
      if (value === "DENY" || value === "SAMEORIGIN") {
        return false;
      }
      if (value.startsWith("ALLOW-FROM")) {
        const allowed = value.replace(/^ALLOW-FROM\s+/i, "").trim();
        if (!siteUrl || !matchesCspSource(allowed, siteUrl)) {
          return false;
        }
      }
    }
  }

  return true;
}

/**
 * Resolves the effective preview tier for a project card:
 * 1. "iframe" if liveUrl is safe HTTPS, non-GitHub, embeddable (or manually overridden), and has not timed out/errored.
 * 2. "screenshot" if a local/configured screenshot is available and has not failed to load.
 * 3. "metadata" fallback card otherwise.
 */
export function resolvePreviewTier(
  project: {
    liveUrl: string | null;
    previewIframe: boolean;
    image: string | null;
    screenshotAvailable?: boolean;
  },
  runtimeState?: {
    iframeFailed?: boolean;
    imageFailed?: boolean;
  }
): PreviewTier {
  const canEmbed =
    project.previewIframe &&
    Boolean(project.liveUrl) &&
    isSafeHttpsUrl(project.liveUrl) &&
    !isGitHubHost(project.liveUrl) &&
    !runtimeState?.iframeFailed;

  if (canEmbed) {
    return "iframe";
  }

  const canShowScreenshot =
    Boolean(project.image) &&
    project.screenshotAvailable !== false &&
    !runtimeState?.imageFailed;

  if (canShowScreenshot) {
    return "screenshot";
  }

  return "metadata";
}

export function computeIframeScale(
  containerWidth: number,
  viewportWidth = IFRAME_VIEWPORT_WIDTH
): number {
  if (!Number.isFinite(containerWidth) || containerWidth <= 0 || viewportWidth <= 0) {
    return 0.35;
  }
  return Math.max(0.15, Math.min(1, containerWidth / viewportWidth));
}
