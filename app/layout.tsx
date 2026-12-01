import type { Metadata } from "next";
import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import { buildPortfolioJsonLd, buildPortfolioMetadata } from "@/src/lib/seo";
import { getThemeInitScript, THEME_COLORS } from "@/src/lib/theme";
import SmoothScroll from "@/src/components/SmoothScroll";
import CustomCursor from "@/src/components/CustomCursor";
import PageTransition from "@/src/components/PageTransition";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-bricolage",
  display: "swap",
  preload: true,
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = buildPortfolioMetadata();

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = buildPortfolioJsonLd();

  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`dark ${bricolage.variable} ${jetbrains.variable}`}
    >
      <head>
        <meta name="theme-color" content={THEME_COLORS.dark} />
        <script dangerouslySetInnerHTML={{ __html: getThemeInitScript() }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body suppressHydrationWarning className="min-h-screen antialiased">
        <SmoothScroll />
        <CustomCursor />
        <PageTransition>{children}</PageTransition>
      </body>
    </html>
  );
}
