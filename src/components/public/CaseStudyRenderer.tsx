"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronLeft, ChevronRight, Code2, ExternalLink, LayoutGrid } from "lucide-react";
import type { CaseStudyBlock } from "@/lib/validators/blocks";
import { sanitizeRichText } from "@/lib/sanitize-html";

function GallerySlider({
  images,
  isMobileFrames,
}: {
  images: Array<{ url: string; alt: string; caption: string }>;
  isMobileFrames: boolean;
}) {
  const [idx, setIdx] = useState(0);
  const active = images[idx];
  const prev = () => setIdx((i) => (i - 1 + images.length) % images.length);
  const next = () => setIdx((i) => (i + 1) % images.length);

  return (
    <section
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }}
      className="surface-frame rounded-[16px] p-4 sm:p-6 md:p-10 focus-visible:outline-offset-4"
    >
      <div className="relative flex items-center justify-center min-h-[280px] sm:min-h-[380px] md:min-h-[460px]">
        <img
          src={active.url}
          alt={active.alt}
          className={`mx-auto block ${
            isMobileFrames
              ? "max-h-[440px] w-auto rounded-[10px] shadow-[var(--shadow-md)] object-contain"
              : "w-full max-w-[1040px] h-auto rounded-[10px] border border-[color:var(--color-ink)]/10 shadow-[var(--shadow-md)] object-contain"
          }`}
        />
      </div>
      <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[color:var(--stroke-divider)] pt-5">
        <p className="text-sm font-medium text-[color:var(--color-ink)]" aria-live="polite">
          <span className="text-[color:var(--color-muted)] tabular-nums mr-2">
            {idx + 1} / {images.length}
          </span>
          {active.caption}
        </p>
        {images.length > 1 && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous screenshot"
              className="surface-pill inline-flex h-11 w-11 items-center justify-center rounded-full text-[color:var(--color-ink)]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next screenshot"
              className="surface-pill inline-flex h-11 w-11 items-center justify-center rounded-full text-[color:var(--color-ink)]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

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
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[color:var(--stroke-divider)]">
          <Link
            href="/#work"
            className="surface-pill inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-[color:var(--color-ink)]"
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
                className="on-dark btn-primary-dark inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold"
              >
                <span>Live site</span>
                <ExternalLink className="h-4 w-4 text-[color:var(--color-accent-on-dark)]" />
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="surface-pill inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold text-[color:var(--color-ink)]"
              >
                <Code2 className="h-4 w-4" />
                <span>Source code</span>
              </a>
            )}
            {project.figmaUrl && (
              <a
                href={project.figmaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="surface-pill inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold text-[color:var(--color-ink)]"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Figma file</span>
              </a>
            )}
          </div>
        </div>

        <header className="pt-10 pb-8 md:pt-14 md:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-3">
            {project.subtitle && (
              <p className="text-sm font-semibold text-[color:var(--color-accent-text)]">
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
              <p className="text-lg leading-[1.55] text-[color:var(--color-muted)] max-w-[60ch]">
                {project.overview}
              </p>
            )}
          </div>

          <dl className="surface-card-muted lg:col-span-4 grid grid-cols-2 gap-4 rounded-[14px] p-5 m-0">
            <div>
              <dt className="text-xs font-semibold text-[color:var(--color-muted)]">Role</dt>
              <dd className="mt-1 text-sm font-semibold text-[color:var(--color-ink)] m-0">
                {project.role}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[color:var(--color-muted)]">Year</dt>
              <dd className="mt-1 text-sm font-semibold text-[color:var(--color-ink)] tabular-nums m-0">
                {project.year || project.timeline}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs font-semibold text-[color:var(--color-muted)]">
                Tools &amp; stack
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[color:var(--color-ink)] m-0">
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
                  <GallerySlider
                    key={block.id}
                    images={block.images}
                    isMobileFrames={isMobileFrames}
                  />
                );
              case "image":
                return (
                  <figure key={block.id} className="m-0 space-y-2">
                    <div className="surface-frame rounded-[16px] p-4">
                      <img src={block.url} alt={block.alt} className="w-full h-auto rounded-[10px]" />
                    </div>
                    {block.caption && (
                      <figcaption className="text-sm text-[color:var(--color-muted)]">
                        {block.caption}
                      </figcaption>
                    )}
                  </figure>
                );
              case "text":
                return (
                  <section key={block.id} className="pt-4 border-t border-[color:var(--stroke-divider)] space-y-3">
                    <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em]">
                      {block.number && (
                        <span className="text-[color:var(--color-accent-text)] mr-2 tabular-nums">
                          {block.number}
                        </span>
                      )}
                      {block.heading}
                    </h2>
                    <div
                      className="text-base leading-[1.65] text-[color:var(--color-muted)] max-w-[66ch] space-y-3 [&_strong]:text-[color:var(--color-ink)] [&_a]:text-[color:var(--color-accent-text)] [&_a]:underline [&_ul]:list-disc [&_ul]:pl-6"
                      dangerouslySetInnerHTML={{ __html: sanitizeRichText(block.html) }}
                    />
                  </section>
                );
              case "process_steps":
                return (
                  <section key={block.id} className="pt-8 border-t border-[color:var(--stroke-divider)] space-y-6">
                    <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em]">
                      {block.number && (
                        <span className="text-[color:var(--color-accent-text)] mr-2 tabular-nums">
                          {block.number}
                        </span>
                      )}
                      {block.heading}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {block.steps.map((s) => (
                        <div key={s.step} className="surface-card rounded-[14px] p-6 space-y-2">
                          <span className="text-xs font-bold text-[color:var(--color-accent-text)] tabular-nums">
                            Step {s.step}
                          </span>
                          <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                            {s.title}
                          </h3>
                          <p className="text-sm leading-[1.6] text-[color:var(--color-muted)]">
                            {s.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              case "quote":
                return (
                  <blockquote key={block.id} className="surface-card rounded-[16px] p-8 m-0 space-y-3">
                    <p className="text-xl font-medium leading-[1.5] text-[color:var(--color-ink)]">
                      &ldquo;{block.quote}&rdquo;
                    </p>
                    {block.author && (
                      <footer className="text-sm text-[color:var(--color-muted)]">
                        — {block.author}{block.role ? `, ${block.role}` : ""}
                      </footer>
                    )}
                  </blockquote>
                );
              case "metrics":
                return (
                  <section key={block.id} className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {block.items.map((m, i) => (
                      <div key={i} className="surface-card rounded-[14px] p-6 text-center">
                        <p className="font-[family-name:var(--font-display)] text-3xl font-black text-[color:var(--color-ink)] tabular-nums">
                          {m.value}
                        </p>
                        <p className="mt-1 text-sm text-[color:var(--color-muted)]">{m.label}</p>
                      </div>
                    ))}
                  </section>
                );
              case "figma_embed":
                return (
                  <section key={block.id} className="space-y-2">
                    <div className="surface-frame rounded-[16px] overflow-hidden aspect-[16/9]">
                      <iframe
                        src={block.url}
                        title={block.title}
                        sandbox="allow-scripts allow-same-origin allow-popups"
                        className="w-full h-full border-0"
                        allowFullScreen
                      />
                    </div>
                    {block.caption && (
                      <p className="text-sm text-[color:var(--color-muted)]">{block.caption}</p>
                    )}
                  </section>
                );
              case "video":
                return (
                  <section key={block.id} className="space-y-2">
                    <div className="surface-frame rounded-[16px] overflow-hidden aspect-[16/9]">
                      <iframe
                        src={block.url}
                        title={block.title}
                        className="w-full h-full border-0"
                        allowFullScreen
                      />
                    </div>
                    {block.caption && (
                      <p className="text-sm text-[color:var(--color-muted)]">{block.caption}</p>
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
                        <div className="surface-frame rounded-[14px] p-3">
                          <img src={block.beforeUrl} alt={block.beforeAlt} className="w-full rounded-[8px]" />
                        </div>
                      </figure>
                      <figure className="m-0 space-y-2">
                        <span className="placeholder-note">{block.afterLabel}</span>
                        <div className="surface-frame rounded-[14px] p-3">
                          <img src={block.afterUrl} alt={block.afterAlt} className="w-full rounded-[8px]" />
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
          <div className="mt-16 pt-10 border-t border-[color:var(--stroke-divider)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[color:var(--color-muted)]">Next case study</p>
              <p className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em]">
                {nextProject.title}
              </p>
            </div>
            <Link
              href={`/work/${nextProject.slug}`}
              className="on-dark btn-primary-dark group inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold"
            >
              <span>Open {nextProject.title}</span>
              <BookOpen className="h-4 w-4 text-[color:var(--color-accent-on-dark)] transition-transform duration-200 group-hover:scale-110" />
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}
