"use client";

import Link from "next/link";
import { BookOpen, Code2, ExternalLink, LayoutGrid } from "lucide-react";
import type { CaseStudyBlock } from "@/lib/validators/blocks";
import { sanitizeRichText } from "@/lib/sanitize-html";
import { PillCarousel } from "@/components/soft-ui/PillCarousel";
import { SectionReveal } from "@/components/soft-ui/SectionReveal";

export function CaseStudyRenderer({
  project,
  nextProject,
}: {
  project: {
    title: string;
    subtitle: string;
    year: string;
    role: string;
    timeline: string;
    toolsJson: string[];
    cardLayout: "desktop" | "dual-web" | "dual-phone";
    overview: string;
    liveUrl: string | null;
    repoUrl: string | null;
    figmaUrl: string | null;
    blocks: CaseStudyBlock[];
  };
  nextProject: { slug: string; title: string } | null;
}) {
  const isMobileFrames =
    project.cardLayout === "dual-phone" || project.cardLayout === "dual-web";

  return (
    <article className="py-10 md:py-16 lg:py-20" aria-labelledby="case-study-title">
      <div className="page-container">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8">
          <Link
            href="/#work"
            className="nm-btn inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-[color:var(--nm-ink)]"
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            <span>Back to work</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nm-btn-primary inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-bold"
              >
                <span>Live site</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nm-btn inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold text-[color:var(--nm-ink)]"
              >
                <Code2 className="h-4 w-4" aria-hidden="true" />
                <span>Source code</span>
              </a>
            )}
            {project.figmaUrl && (
              <a
                href={project.figmaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="nm-btn inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold text-[color:var(--nm-ink)]"
              >
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>Figma file</span>
              </a>
            )}
          </div>
        </div>

        <header className="pt-8 pb-10 md:pt-12 md:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-3">
            {project.subtitle && (
              <p className="text-sm font-semibold text-[color:var(--nm-accent-text)]">
                {project.subtitle}
              </p>
            )}
            <h1
              id="case-study-title"
              className="font-[family-name:var(--font-display)] font-black tracking-[-0.03em] leading-[1.02] text-[clamp(2.25rem,4.8vw,4rem)]"
            >
              {project.title}
            </h1>
            {project.overview && (
              <p className="text-lg leading-[1.55] text-[color:var(--nm-muted)] max-w-[60ch]">
                {project.overview}
              </p>
            )}
          </div>

          <dl className="nm-card-pressed lg:col-span-4 grid grid-cols-2 gap-4 rounded-[22px] p-6 m-0">
            <div>
              <dt className="text-xs font-semibold text-[color:var(--nm-muted)]">Role</dt>
              <dd className="mt-1 text-sm font-semibold text-[color:var(--nm-ink)] m-0">
                {project.role}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[color:var(--nm-muted)]">Year</dt>
              <dd className="mt-1 text-sm font-semibold text-[color:var(--nm-ink)] tabular-nums m-0">
                {project.year || project.timeline}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs font-semibold text-[color:var(--nm-muted)]">
                Tools &amp; stack
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[color:var(--nm-ink)] m-0">
                {project.toolsJson.join(", ")}
              </dd>
            </div>
          </dl>
        </header>

        <div className="space-y-12">
          {project.blocks.map((block) => {
            switch (block.type) {
              case "gallery":
                return (
                  <PillCarousel
                    key={block.id}
                    slides={block.images}
                    label={block.heading || `${project.title} gallery`}
                    isMobileFrames={isMobileFrames}
                    autoplay={block.autoplay ?? true}
                    intervalMs={block.intervalMs ?? 2000}
                    transition={block.transition ?? "fade"}
                  />
                );
              case "image":
                return (
                  <figure key={block.id} className="m-0 space-y-2">
                    <div className="nm-card-elevated rounded-[22px] p-4">
                      <img src={block.url} alt={block.alt} className="w-full h-auto rounded-[14px]" />
                    </div>
                    {block.caption && (
                      <figcaption className="text-sm text-[color:var(--nm-muted)]">
                        {block.caption}
                      </figcaption>
                    )}
                  </figure>
                );
              case "text":
                return (
                  <SectionReveal key={block.id} className="nm-card rounded-[22px] p-6 md:p-8 space-y-3">
                    <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em]">
                      {block.number && (
                        <span className="text-[color:var(--nm-accent-text)] mr-2 tabular-nums">
                          {block.number}
                        </span>
                      )}
                      {block.heading}
                    </h2>
                    <div
                      className="text-base leading-[1.65] text-[color:var(--nm-muted)] max-w-[66ch] space-y-3 [&_strong]:text-[color:var(--nm-ink)] [&_a]:text-[color:var(--nm-accent-text)] [&_a]:underline [&_ul]:list-disc [&_ul]:pl-6"
                      dangerouslySetInnerHTML={{ __html: sanitizeRichText(block.html) }}
                    />
                  </SectionReveal>
                );
              case "process_steps":
                return (
                  <SectionReveal key={block.id} className="space-y-6">
                    <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em]">
                      {block.number && (
                        <span className="text-[color:var(--nm-accent-text)] mr-2 tabular-nums">
                          {block.number}
                        </span>
                      )}
                      {block.heading}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {block.steps.map((s, idx) => (
                        <div
                          key={s.step}
                          data-reveal-item
                          style={{ ["--reveal-index" as string]: idx }}
                          className="nm-card rounded-[20px] p-6 space-y-2"
                        >
                          <span className="text-xs font-bold text-[color:var(--nm-accent-text)] tabular-nums">
                            Step {s.step}
                          </span>
                          <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                            {s.title}
                          </h3>
                          <p className="text-sm leading-[1.6] text-[color:var(--nm-muted)]">
                            {s.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </SectionReveal>
                );
              case "quote":
                return (
                  <blockquote key={block.id} className="nm-card-stacked rounded-[22px] p-8 m-0 space-y-3">
                    <p className="text-xl font-medium leading-[1.5] text-[color:var(--nm-ink)]">
                      &ldquo;{block.quote}&rdquo;
                    </p>
                    {block.author && (
                      <footer className="text-sm text-[color:var(--nm-muted)]">
                        — {block.author}{block.role ? `, ${block.role}` : ""}
                      </footer>
                    )}
                  </blockquote>
                );
              case "metrics":
                return (
                  <section key={block.id} className="grid grid-cols-2 md:grid-cols-3 gap-5">
                    {block.items.map((m, i) => (
                      <div key={i} className="nm-card rounded-[20px] p-6 text-center">
                        <p className="font-[family-name:var(--font-display)] text-3xl font-black text-[color:var(--nm-ink)] tabular-nums">
                          {m.value}
                        </p>
                        <p className="mt-1 text-sm text-[color:var(--nm-muted)]">{m.label}</p>
                      </div>
                    ))}
                  </section>
                );
              case "figma_embed":
                return (
                  <section key={block.id} className="space-y-2">
                    <div className="nm-card-elevated rounded-[22px] overflow-hidden aspect-[16/9]">
                      <iframe
                        src={block.url}
                        title={block.title}
                        sandbox="allow-scripts allow-same-origin allow-popups"
                        className="w-full h-full border-0"
                        allowFullScreen
                      />
                    </div>
                    {block.caption && (
                      <p className="text-sm text-[color:var(--nm-muted)]">{block.caption}</p>
                    )}
                  </section>
                );
              case "video":
                return (
                  <section key={block.id} className="space-y-2">
                    <div className="nm-card-elevated rounded-[22px] overflow-hidden aspect-[16/9]">
                      <iframe
                        src={block.url}
                        title={block.title}
                        className="w-full h-full border-0"
                        allowFullScreen
                      />
                    </div>
                    {block.caption && (
                      <p className="text-sm text-[color:var(--nm-muted)]">{block.caption}</p>
                    )}
                  </section>
                );
              case "before_after":
                return (
                  <section key={block.id} className="space-y-4">
                    {block.heading && (
                      <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold">
                        {block.heading}
                      </h2>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <figure className="m-0 space-y-2">
                        <span className="placeholder-note">{block.beforeLabel}</span>
                        <div className="nm-card-elevated rounded-[20px] p-3">
                          <img src={block.beforeUrl} alt={block.beforeAlt} className="w-full rounded-[12px]" />
                        </div>
                      </figure>
                      <figure className="m-0 space-y-2">
                        <span className="placeholder-note">{block.afterLabel}</span>
                        <div className="nm-card-elevated rounded-[20px] p-3">
                          <img src={block.afterUrl} alt={block.afterAlt} className="w-full rounded-[12px]" />
                        </div>
                      </figure>
                    </div>
                  </section>
                );
              default:
                return null;
            }
          })}
        </div>

        {nextProject && (
          <div className="mt-16 nm-card-pressed rounded-[24px] p-7 md:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[color:var(--nm-muted)]">Next case study</p>
              <p className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em]">
                {nextProject.title}
              </p>
            </div>
            <Link
              href={`/work/${nextProject.slug}`}
              className="nm-btn-primary group inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-bold"
            >
              <span>Open {nextProject.title}</span>
              <BookOpen className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}
