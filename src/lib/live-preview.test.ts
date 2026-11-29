import test from "node:test";
import assert from "node:assert/strict";
import {
  computeIframeScale,
  isFramingAllowedByHeaders,
  isGitHubHost,
  isPrivateIpAddress,
  isSafeHttpsUrl,
  resolvePreviewTier,
  resolveRepoLiveUrl,
} from "./live-preview";

test("isSafeHttpsUrl enforces https and rejects localhost/private IPs", () => {
  assert.equal(isSafeHttpsUrl("https://hack-stack-sooty.vercel.app"), true);
  assert.equal(isSafeHttpsUrl("http://hack-stack-sooty.vercel.app"), false);
  assert.equal(isSafeHttpsUrl("https://localhost:3000"), false);
  assert.equal(isSafeHttpsUrl("https://127.0.0.1"), false);
  assert.equal(isSafeHttpsUrl("https://10.0.0.5"), false);
  assert.equal(isSafeHttpsUrl("https://192.168.1.1"), false);
  assert.equal(isSafeHttpsUrl("https://172.16.0.1"), false);
  assert.equal(isSafeHttpsUrl("https://169.254.169.254"), false);
  assert.equal(isSafeHttpsUrl("https://[::1]/test"), false);
  assert.equal(isSafeHttpsUrl("https://internal.local"), false);
  assert.equal(isSafeHttpsUrl("javascript:alert(1)"), false);
  assert.equal(isPrivateIpAddress("::ffff:127.0.0.1"), true);
  assert.equal(isPrivateIpAddress("76.76.21.21"), false);
});

test("isGitHubHost blocks github.com and subdomains", () => {
  assert.equal(isGitHubHost("https://github.com/heetwave16/HackStack"), true);
  assert.equal(isGitHubHost("https://gist.github.com/heetwave16"), true);
  assert.equal(isGitHubHost("https://hack-stack-sooty.vercel.app"), false);
});

test("resolveRepoLiveUrl follows override -> homepageUrl -> productionDeploymentUrl priority", () => {
  assert.equal(
    resolveRepoLiveUrl({
      overrideLiveUrl: "https://override.example.com",
      homepageUrl: "https://homepage.example.com",
      productionDeploymentUrl: "https://deploy.example.com",
    }),
    "https://override.example.com/"
  );

  assert.equal(
    resolveRepoLiveUrl({
      overrideLiveUrl: null,
      homepageUrl: "https://homepage.example.com",
      productionDeploymentUrl: "https://deploy.example.com",
    }),
    "https://homepage.example.com/"
  );

  assert.equal(
    resolveRepoLiveUrl({
      overrideLiveUrl: "",
      homepageUrl: null,
      productionDeploymentUrl: "https://deploy.example.com",
    }),
    "https://deploy.example.com/"
  );

  assert.equal(
    resolveRepoLiveUrl({
      overrideLiveUrl: null,
      homepageUrl: "not-a-url",
      productionDeploymentUrl: null,
    }),
    null
  );
});

test("isFramingAllowedByHeaders evaluates X-Frame-Options and CSP frame-ancestors", () => {
  assert.equal(isFramingAllowedByHeaders({}, "https://heet.vercel.app"), true);
  assert.equal(
    isFramingAllowedByHeaders({ xFrameOptions: "DENY" }, "https://heet.vercel.app"),
    false
  );
  assert.equal(
    isFramingAllowedByHeaders({ xFrameOptions: "SAMEORIGIN" }, "https://heet.vercel.app"),
    false
  );
  assert.equal(
    isFramingAllowedByHeaders(
      { contentSecurityPolicy: "default-src 'self'; frame-ancestors 'none'" },
      "https://heet.vercel.app"
    ),
    false
  );
  assert.equal(
    isFramingAllowedByHeaders(
      { contentSecurityPolicy: "frame-ancestors 'self'" },
      "https://heet.vercel.app"
    ),
    false
  );
  assert.equal(
    isFramingAllowedByHeaders(
      { contentSecurityPolicy: "frame-ancestors https://other.example.com" },
      "https://heet.vercel.app"
    ),
    false
  );
  assert.equal(
    isFramingAllowedByHeaders(
      {
        xFrameOptions: "DENY",
        contentSecurityPolicy: "frame-ancestors https://*.vercel.app",
      },
      "https://heet.vercel.app"
    ),
    true
  );
  assert.equal(
    isFramingAllowedByHeaders(
      { contentSecurityPolicy: "frame-ancestors *" },
      "https://heet.vercel.app"
    ),
    true
  );
});

test("resolvePreviewTier enforces iframe -> screenshot -> metadata fallback order", () => {
  const base = {
    liveUrl: "https://hack-stack-sooty.vercel.app",
    previewIframe: true,
    image: "/img/projects/HackStack.webp",
    screenshotAvailable: true,
  };

  assert.equal(resolvePreviewTier(base), "iframe");
  assert.equal(resolvePreviewTier(base, { iframeFailed: true }), "screenshot");
  assert.equal(
    resolvePreviewTier(base, { iframeFailed: true, imageFailed: true }),
    "metadata"
  );
  assert.equal(
    resolvePreviewTier({ ...base, previewIframe: false, screenshotAvailable: false }),
    "metadata"
  );
  assert.equal(
    resolvePreviewTier({
      ...base,
      liveUrl: "https://github.com/heetwave16/HackStack",
      previewIframe: true,
    }),
    "screenshot"
  );
});

test("computeIframeScale maps container width to clamped scale ratio", () => {
  assert.equal(computeIframeScale(640, 1280), 0.5);
  assert.equal(computeIframeScale(1280, 1280), 1);
  assert.equal(computeIframeScale(2000, 1280), 1);
  assert.equal(computeIframeScale(0, 1280), 0.35);
});
