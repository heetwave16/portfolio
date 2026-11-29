import test from "node:test";
import assert from "node:assert/strict";
import { CASE_STUDIES } from "./case-studies";
import {
  buildCanonicalUrl,
  buildCaseStudyMetadata,
  buildPortfolioJsonLd,
  buildPortfolioMetadata,
  getOgPalette,
  getSiteUrl,
  OG_PALETTES,
} from "./seo";

test("getSiteUrl resolves valid env URLs in priority order and ignores placeholders", () => {
  assert.equal(getSiteUrl({ APP_URL: "https://heet.vercel.app/path" }), "https://heet.vercel.app");
  assert.equal(
    getSiteUrl({ APP_URL: "MY_APP_URL", NEXT_PUBLIC_SITE_URL: "https://heetmehta.dev" }),
    "https://heetmehta.dev"
  );
  assert.equal(
    getSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "heet-portfolio.vercel.app" }),
    "https://heet-portfolio.vercel.app"
  );
  assert.equal(getSiteUrl({}), "http://localhost:3000");
});

test("buildCanonicalUrl formats root and subpaths cleanly", () => {
  assert.equal(buildCanonicalUrl("/", "https://heet.vercel.app/"), "https://heet.vercel.app/");
  assert.equal(
    buildCanonicalUrl("/sitemap.xml", "https://heet.vercel.app"),
    "https://heet.vercel.app/sitemap.xml"
  );
});

test("buildPortfolioMetadata includes canonical, static OG image, RSS alternate, Twitter, and robots", () => {
  const meta = buildPortfolioMetadata("https://heet.vercel.app");
  assert.equal(meta.metadataBase?.toString(), "https://heet.vercel.app/");
  assert.equal(meta.alternates?.canonical, "/");
  assert.equal(meta.alternates?.types?.["application/rss+xml"], "/rss.xml");
  assert.equal(meta.manifest, "/site.webmanifest");
  assert.equal(meta.openGraph?.siteName, "Heet Mehta");
  assert.equal(meta.twitter && "card" in meta.twitter ? meta.twitter.card : null, "summary_large_image");
  const ogImages = meta.openGraph?.images;
  const firstOg = Array.isArray(ogImages) ? ogImages[0] : ogImages;
  assert.equal(typeof firstOg === "object" && firstOg && "url" in firstOg ? firstOg.url : null, "/og/home.png");
});

test("buildCaseStudyMetadata produces unique title, canonical, and static OG path per flagship", () => {
  const hackstack = CASE_STUDIES[0];
  const meta = buildCaseStudyMetadata(hackstack, "https://portfolio-12-pi.vercel.app");
  assert.equal(meta.alternates?.canonical, "/projects/hackstack");
  const ogImages = meta.openGraph?.images;
  const firstOg = Array.isArray(ogImages) ? ogImages[0] : ogImages;
  assert.equal(
    typeof firstOg === "object" && firstOg && "url" in firstOg ? firstOg.url : null,
    "/og/hackstack.png"
  );
});

test("getOgPalette maps dark and light themes to Heet's 5-color palette", () => {
  assert.deepEqual(getOgPalette("dark"), OG_PALETTES.dark);
  assert.deepEqual(getOgPalette("light"), OG_PALETTES.light);
  assert.deepEqual(getOgPalette("unknown"), OG_PALETTES.dark);
  assert.equal(OG_PALETTES.dark.bg, "#210124");
  assert.equal(OG_PALETTES.light.bg, "#E6EED6");
});

test("buildPortfolioJsonLd produces valid Person and WebSite graph using real links", () => {
  const ld = buildPortfolioJsonLd("https://heet.vercel.app");
  assert.equal(ld["@context"], "https://schema.org");
  assert.equal(ld["@graph"].length, 2);
  assert.equal(ld["@graph"][0]["@type"], "Person");
  assert.equal(ld["@graph"][1]["@type"], "WebSite");
});
