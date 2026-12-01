import React from "react";
import { ArrowUpRight } from "lucide-react";
import content from "@/src/content/content.json";
import Reveal from "./Reveal";
import SectionHeader from "./SectionHeader";

export interface WritingPost {
  title: string;
  date: string;
  summary: string;
  url: string;
}

/**
 * Writing items — only real, published posts. Verified against the public
 * GitHub profile (no blog field, no gists, no writing repository), so the
 * list is intentionally empty: nothing is invented to fill the section.
 */
export const WRITING_POSTS: readonly WritingPost[] = [];

export default function WritingSection() {
  return (
    <section id="writing" className="section">
      <div className="site-wrap">
        <SectionHeader
          label={content.writing.eyebrow}
          title={content.writing.heading}
          intro={content.writing.subtitle}
        />

        {WRITING_POSTS.length > 0 ? (
          <ul className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {WRITING_POSTS.map((post) => (
              <Reveal as="li" key={post.title}>
                <article
                  className="card-interactive flex h-full flex-col p-5"
                  data-cursor="view"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="h3 text-[var(--text)]">
                      <a
                        href={post.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="transition-colors hover:text-[var(--accent-text)]"
                      >
                        {post.title}
                      </a>
                    </h3>
                    <span className="mono-data shrink-0 text-[var(--text-muted)]">
                      {post.date}
                    </span>
                  </div>
                  <p className="body-copy mt-2.5">
                    {post.summary}
                  </p>
                  <div className="mt-auto pt-5">
                    <a
                      href={post.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-underline text-[length:var(--text-small)]"
                    >
                      Read
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
          </ul>
        ) : (
          <Reveal>
            <div className="card p-6">
              <p className="type-mono-label text-[var(--accent-text)]">
                {content.writing.emptyTitle}
              </p>
              <p className="body-copy mt-3">{content.writing.emptyBody}</p>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
