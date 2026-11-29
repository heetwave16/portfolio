import type { Metadata } from "next";
import content from "../content/content.json";
import { SITE_CONFIG } from "../config";
import type { CaseStudy } from "./case-studies";
import type { ThemeMode } from "./theme";

export interface OgPalette {
  bg: string;
  surface: string;
  border: string;
  grid: string;
  text: string;
  muted: string;
  accent: string;
  onAccent: string;
}

export const OG_PALETTES: Record<ThemeMode, OgPalette> = {
  dark: {
    bg: "#210124",
    surface: "#0B3C49",
    border: "rgba(230, 238, 214, 0.22)",
    grid: "rgba(230, 238, 214, 0.06)",
    text: "#E6EED6",
    muted: "#B3B6B7",
    accent: "#DF2A36",
    onAccent: "#FFFFFF",
  },
  light: {
    bg: "#E6EED6",
    surface: "#DAE4C6",
    border: "rgba(33, 1, 36, 0.24)",
    grid: "rgba(33, 1, 36, 0.06)",
    text: "#210124",
    muted: "#0B3C49",
    accent: "#DF2A36",
    onAccent: "#FFFFFF",
  },
};

export function getOgPalette(theme: unknown): OgPalette {
  return theme === "light" ? OG_PALETTES.light : OG_PALETTES.dark;
}

export function getSiteUrl(env?: {
  APP_URL?: string;
  NEXT_PUBLIC_SITE_URL?: string;
  VERCEL_PROJECT_PRODUCTION_URL?: string;
  VERCEL_URL?: string;
}): string {
  const source = env ?? process.env;
  const candidates = [
    source.APP_URL,
    source.NEXT_PUBLIC_SITE_URL,
    source.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${source.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    source.VERCEL_URL ? `https://${source.VERCEL_URL}` : undefined,
  ];

  for (const raw of candidates) {
    if (!raw || typeof raw !== "string") continue;
    const trimmed = raw.trim();
    if (!trimmed || trimmed === "MY_APP_URL") continue;
    try {
      const parsed = new URL(trimmed.startsWith("http") ? trimmed : `https://${trimmed}`);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.origin;
      }
    } catch {
      // Ignore malformed env values
    }
  }

  return "http://localhost:3000";
}

export function buildCanonicalUrl(pathname: string, siteUrl = getSiteUrl()): string {
  const base = siteUrl.replace(/\/+$/, "");
  const cleanPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return cleanPath === "/" ? `${base}/` : `${base}${cleanPath}`;
}

export function buildPortfolioMetadata(siteUrl = getSiteUrl()): Metadata {
  const metadataBase = new URL(siteUrl);

  return {
    metadataBase,
    title: {
      default: content.meta.title,
      template: `%s | ${SITE_CONFIG.fullName}`,
    },
    description: content.meta.description,
    applicationName: `${SITE_CONFIG.fullName} Portfolio`,
    manifest: "/site.webmanifest",
    authors: [{ name: SITE_CONFIG.fullName, url: SITE_CONFIG.githubUrl }],
    creator: SITE_CONFIG.fullName,
    publisher: SITE_CONFIG.fullName,
    keywords: [
      SITE_CONFIG.fullName,
      SITE_CONFIG.githubUsername,
      "CS AI/ML Portfolio",
      "Full-Stack TypeScript",
      "Developer Tools",
      "CLI Utilities",
      "Open Source",
    ],
    alternates: {
      canonical: "/",
      types: {
        "application/rss+xml": SITE_CONFIG.rssPath,
      },
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon.svg", type: "image/svg+xml" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    openGraph: {
      type: "website",
      locale: "en_US",
      url: "/",
      siteName: SITE_CONFIG.fullName,
      title: content.meta.title,
      description: content.meta.description,
      images: [
        {
          url: "/og/home.png",
          width: 1200,
          height: 630,
          alt: `${SITE_CONFIG.fullName} — Engineering Portfolio`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: content.meta.title,
      description: content.meta.description,
      images: ["/og/home.png"],
    },
  };
}

export function buildCaseStudyMetadata(study: CaseStudy, siteUrl = getSiteUrl()): Metadata {
  const metadataBase = new URL(siteUrl);
  const canonicalPath = `/projects/${study.slug}`;

  return {
    metadataBase,
    title: {
      absolute: study.seoTitle,
    },
    description: study.seoDescription,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "article",
      locale: "en_US",
      url: canonicalPath,
      siteName: SITE_CONFIG.fullName,
      title: study.seoTitle,
      description: study.seoDescription,
      images: [
        {
          url: study.ogImage,
          width: 1200,
          height: 630,
          alt: `${study.name} — Engineering Case Study by ${SITE_CONFIG.fullName}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: study.seoTitle,
      description: study.seoDescription,
      images: [study.ogImage],
    },
  };
}

export function buildPortfolioJsonLd(siteUrl = getSiteUrl()) {
  const canonical = buildCanonicalUrl("/", siteUrl);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${canonical}#person`,
        name: SITE_CONFIG.fullName,
        alternateName: SITE_CONFIG.githubUsername,
        description: content.hero.tagline,
        url: canonical,
        email: `mailto:${SITE_CONFIG.email}`,
        sameAs: [SITE_CONFIG.githubUrl, SITE_CONFIG.linkedinUrl],
        address: {
          "@type": "PostalAddress",
          addressLocality: "Pune",
          addressCountry: "IN",
        },
      },
      {
        "@type": "WebSite",
        "@id": `${canonical}#website`,
        name: content.meta.title,
        description: content.meta.description,
        url: canonical,
        author: {
          "@id": `${canonical}#person`,
        },
      },
    ],
  };
}
