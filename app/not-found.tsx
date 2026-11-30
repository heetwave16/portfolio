import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Navbar from "@/src/components/Navbar";
import SiteFooter from "@/src/components/SiteFooter";
import { ThemeProvider } from "@/src/components/ThemeProvider";

export default function NotFound() {
  return (
    <ThemeProvider>
      <span id="top" className="block scroll-mt-0" aria-hidden="true" />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Navbar isHome={false} />

      <main id="main-content" className="flex min-h-[calc(100vh-140px)] flex-col pt-[var(--nav-height)]">
        <div className="site-wrap flex flex-1 flex-col justify-center py-20">
          <p className="eyebrow">Status 404 · Route not found</p>
          <h1 className="display mt-6">
            404<span className="text-[var(--accent)]">.</span>
          </h1>
          <p className="lead measure mt-4 text-[var(--text-secondary)]">
            That page does not exist. The work, the source, and the contact details all live on the
            home page.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/" className="btn btn-primary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to home
            </Link>
            <Link href="/#projects" className="btn btn-secondary">
              View selected work
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </ThemeProvider>
  );
}
