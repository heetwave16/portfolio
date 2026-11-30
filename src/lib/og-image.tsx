import { ImageResponse } from "next/og";
import content from "@/src/content/content.json";
import { SITE_CONFIG } from "@/src/config";
import { getOgPalette } from "@/src/lib/seo";
import type { ThemeMode } from "@/src/lib/theme";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export const OG_IMAGE_ALT = `${SITE_CONFIG.fullName} — ${content.hero.tagline}`;
export const OG_IMAGE_CONTENT_TYPE = "image/png";

/**
 * Generates a 1200x630 architectural share card using only Heet's name,
 * tagline, and active dark/light palette tokens (no fabricated claims).
 */
export function renderPortfolioOgImage(theme: ThemeMode = "dark") {
  const palette = getOgPalette(theme);
  const accentLabelBg = theme === "light" ? "#210124" : "#0B3C49";
  const accentLabelText = "#E6EED6";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          position: "relative",
          backgroundColor: palette.bg,
          color: palette.text,
          padding: "56px 68px",
          fontFamily: "sans-serif",
          overflow: "hidden",
        }}
      >
        {/* Top scarlet architectural hairline */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 6,
            backgroundColor: palette.accent,
            display: "flex",
          }}
        />

        {/* Subtle 4-column architectural grid hairlines */}
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 300,
            width: 1,
            backgroundColor: palette.grid,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 600,
            width: 1,
            backgroundColor: palette.grid,
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 900,
            width: 1,
            backgroundColor: palette.grid,
            display: "flex",
          }}
        />

        {/* Right architectural surface block */}
        <div
          style={{
            position: "absolute",
            top: 44,
            right: 44,
            bottom: 44,
            width: 240,
            borderRadius: 12,
            backgroundColor: palette.surface,
            border: `1px solid ${palette.border}`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 28,
          }}
        >
          {/* Monogram mark */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 34,
                fontWeight: 700,
                letterSpacing: "-0.04em",
                color: palette.text,
              }}
            >
              <span>H</span>
              <span style={{ color: palette.accent }}>M</span>
            </div>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                backgroundColor: palette.accent,
                display: "flex",
              }}
            />
          </div>

          {/* Structural middle section using real hero kicker */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
              borderTop: `1px solid ${palette.border}`,
              borderBottom: `1px solid ${palette.border}`,
              paddingTop: 20,
              paddingBottom: 20,
            }}
          >
            <div
              style={{
                fontSize: 12,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: palette.muted,
                display: "flex",
              }}
            >
              Portfolio
            </div>
            <div
              style={{
                fontSize: 17,
                lineHeight: 1.4,
                fontWeight: 600,
                color: palette.text,
                display: "flex",
              }}
            >
              {content.hero.eyebrow}
            </div>
          </div>

          {/* Palette swatch proof */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div
              style={{
                fontSize: 13,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: palette.muted,
                display: "flex",
              }}
            >
              {theme === "light" ? "Light Palette" : "Dark Palette"}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 4,
                  backgroundColor: "#210124",
                  border: `1px solid ${palette.border}`,
                  display: "flex",
                }}
              />
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 4,
                  backgroundColor: "#0B3C49",
                  border: `1px solid ${palette.border}`,
                  display: "flex",
                }}
              />
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 4,
                  backgroundColor: "#DF2A36",
                  display: "flex",
                }}
              />
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 4,
                  backgroundColor: "#E6EED6",
                  border: `1px solid ${palette.border}`,
                  display: "flex",
                }}
              />
            </div>
          </div>
        </div>

        {/* Top row: kicker */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            maxWidth: 820,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              backgroundColor: accentLabelBg,
              color: accentLabelText,
              borderRadius: 4,
              padding: "8px 14px",
              fontSize: 16,
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            {SITE_CONFIG.monogram} · {SITE_CONFIG.githubUsername}
          </div>
        </div>

        {/* Center row: Name + Tagline */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 24,
            maxWidth: 820,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 92,
              fontWeight: 700,
              lineHeight: 0.96,
              letterSpacing: "-0.04em",
              color: palette.text,
            }}
          >
            <span>{SITE_CONFIG.fullName}</span>
          </div>

          <div
            style={{
              width: 72,
              height: 4,
              backgroundColor: palette.accent,
              display: "flex",
            }}
          />

          <div
            style={{
              fontSize: 30,
              lineHeight: 1.38,
              color: palette.muted,
              maxWidth: 780,
              display: "flex",
            }}
          >
            {content.hero.tagline}
          </div>
        </div>

        {/* Bottom row: clean URL proof */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            maxWidth: 820,
            borderTop: `1px solid ${palette.border}`,
            paddingTop: 22,
            fontSize: 18,
            color: palette.muted,
          }}
        >
          <span style={{ color: palette.text, fontWeight: 600 }}>
            github.com/{SITE_CONFIG.githubUsername}
          </span>
          <span>{SITE_CONFIG.cityLabel}</span>
        </div>
      </div>
    ),
    {
      ...OG_IMAGE_SIZE,
    }
  );
}
