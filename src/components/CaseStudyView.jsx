import { useEffect, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  LayoutGrid,
} from "lucide-react";

export function CaseStudyView({ project, nextProject, onBack, onOpenProject }) {
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    setSlideIndex(0);
  }, [project.slug]);

  const total = project.gallery.length;
  const activeSlide = project.gallery[slideIndex];

  const prev = () => setSlideIndex((i) => (i - 1 + total) % total);
  const next = () => setSlideIndex((i) => (i + 1) % total);

  const handleGalleryKey = (event) => {
    if (event.key === "ArrowLeft") prev();
    if (event.key === "ArrowRight") next();
  };

  const isMobileFrames =
    project.layout === "dual-phone" || project.layout === "dual-web";

  return (
    <article
      className="soft-enter py-10 md:py-16 lg:py-20"
      aria-labelledby="case-study-title"
    >
      <div className="page-container">
        {/* Top bar: back link + external links */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[color:var(--stroke-divider)]">
          <a
            href="#work"
            onClick={(e) => {
              e.preventDefault();
              onBack();
            }}
            className="surface-pill inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-[color:var(--color-ink)]"
          >
            <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            <span>Back to work</span>
          </a>

          <div className="flex flex-wrap items-center gap-2.5">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="on-dark btn-primary-dark inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold"
              >
                <span>Live site</span>
                <ExternalLink
                  className="h-4 w-4 text-[color:var(--color-accent-on-dark)]"
                  aria-hidden="true"
                />
              </a>
            ) : (
              <span className="placeholder-note">Live URL [PLACEHOLDER]</span>
            )}

            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="surface-pill inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold text-[color:var(--color-ink)]"
              >
                <span>Source code</span>
                <Code2 className="h-4 w-4" aria-hidden="true" />
              </a>
            ) : (
              <span className="placeholder-note">GitHub / Figma [PLACEHOLDER]</span>
            )}
          </div>
        </div>

        {/* Title & metadata strip */}
        <header className="pt-10 pb-8 md:pt-14 md:pb-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-sm font-semibold text-[color:var(--color-accent-text)]">
              {project.subtitle}
            </p>
            <h1
              id="case-study-title"
              tabIndex={-1}
              className="font-[family-name:var(--font-display)] font-black tracking-[-0.03em] leading-[1.02] text-[clamp(2.25rem,4.8vw,4rem)] focus:outline-none"
            >
              {project.title}
            </h1>
            <p className="text-lg leading-[1.55] text-[color:var(--color-muted)] max-w-[60ch]">
              {project.overview}
            </p>
          </div>

          <dl className="surface-card-muted lg:col-span-4 grid grid-cols-2 gap-4 rounded-[14px] p-5 m-0">
            <div>
              <dt className="text-xs font-semibold text-[color:var(--color-muted)]">
                Role
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[color:var(--color-ink)] m-0">
                {project.role}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-[color:var(--color-muted)]">
                Year
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[color:var(--color-ink)] tabular-nums m-0">
                {project.year}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-xs font-semibold text-[color:var(--color-muted)]">
                Tools &amp; stack
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[color:var(--color-ink)] m-0">
                {project.tools.join(", ")}
              </dd>
            </div>
          </dl>
        </header>

        {/* Accessible interactive screenshot gallery */}
        <section
          aria-label={`${project.title} screenshots`}
          tabIndex={0}
          onKeyDown={handleGalleryKey}
          className="surface-frame rounded-[16px] p-4 sm:p-6 md:p-10 focus-visible:outline-offset-4"
        >
          <div className="relative flex items-center justify-center min-h-[280px] sm:min-h-[380px] md:min-h-[460px]">
            <img
              key={activeSlide.src}
              src={activeSlide.src}
              alt={activeSlide.alt}
              className={`soft-enter mx-auto block ${
                isMobileFrames
                  ? "max-h-[440px] w-auto rounded-[10px] shadow-[var(--shadow-md)] object-contain"
                  : "w-full max-w-[1040px] h-auto rounded-[10px] border border-[color:var(--color-ink)]/10 shadow-[var(--shadow-md)] object-contain"
              }`}
            />
          </div>

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[color:var(--stroke-divider)] pt-5">
            <p
              className="text-sm font-medium text-[color:var(--color-ink)]"
              aria-live="polite"
            >
              <span className="text-[color:var(--color-muted)] tabular-nums mr-2">
                {slideIndex + 1} / {total}
              </span>
              {activeSlide.caption}
            </p>

            {total > 1 && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous screenshot"
                  className="surface-pill inline-flex h-11 w-11 items-center justify-center rounded-full text-[color:var(--color-ink)]"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next screenshot"
                  className="surface-pill inline-flex h-11 w-11 items-center justify-center rounded-full text-[color:var(--color-ink)]"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Structured case study narrative */}
        <div className="mt-14 md:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-10">
          {/* 01 Problem */}
          <section className="lg:col-span-6 space-y-3">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em]">
              <span className="text-[color:var(--color-accent-text)] mr-2 tabular-nums">
                01
              </span>
              Problem
            </h2>
            <p className="text-base leading-[1.65] text-[color:var(--color-muted)] max-w-[60ch]">
              {project.problem}
            </p>
          </section>

          {/* 02 My Role */}
          <section className="lg:col-span-6 space-y-3">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em]">
              <span className="text-[color:var(--color-accent-text)] mr-2 tabular-nums">
                02
              </span>
              My role
            </h2>
            <p className="text-base leading-[1.65] text-[color:var(--color-muted)] max-w-[60ch]">
              {project.myRole}
            </p>
          </section>

          {/* 03 Process (numbered because it is a sequence) */}
          <section className="lg:col-span-12 pt-8 border-t border-[color:var(--stroke-divider)] space-y-6">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em]">
              <span className="text-[color:var(--color-accent-text)] mr-2 tabular-nums">
                03
              </span>
              Process
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {project.process.map((item) => (
                <div
                  key={item.step}
                  className="surface-card rounded-[14px] p-6 space-y-2 hover:border-[color:var(--stroke-hover)] hover:shadow-[var(--shadow-md)] hover:-translate-y-0.5"
                >
                  <span className="text-xs font-bold text-[color:var(--color-accent-text)] tabular-nums">
                    Step {item.step}
                  </span>
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.015em]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-[1.6] text-[color:var(--color-muted)]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 04 Key Decisions */}
          <section className="lg:col-span-6 pt-8 border-t border-[color:var(--stroke-divider)] space-y-5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em]">
              <span className="text-[color:var(--color-accent-text)] mr-2 tabular-nums">
                04
              </span>
              Key decisions
            </h2>
            <div className="space-y-4">
              {project.decisions.map((decision) => (
                <div key={decision.title} className="space-y-1">
                  <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[color:var(--color-ink)]">
                    {decision.title}
                  </h3>
                  <p className="text-base leading-[1.6] text-[color:var(--color-muted)] max-w-[60ch]">
                    {decision.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 05 Outcome */}
          <section className="lg:col-span-6 pt-8 border-t border-[color:var(--stroke-divider)] space-y-4">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em]">
              <span className="text-[color:var(--color-accent-text)] mr-2 tabular-nums">
                05
              </span>
              Outcome &amp; learnings
            </h2>
            <p className="text-base leading-[1.65] text-[color:var(--color-muted)] max-w-[60ch]">
              {project.outcome}
            </p>
          </section>
        </div>

        {/* Next project CTA */}
        <div className="mt-16 pt-10 border-t border-[color:var(--stroke-divider)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[color:var(--color-muted)]">
              Next case study
            </p>
            <p className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em] text-[color:var(--color-ink)]">
              {nextProject.title}
            </p>
          </div>

          <a
            href={`#/work/${nextProject.slug}`}
            onClick={(e) => {
              e.preventDefault();
              onOpenProject(nextProject.slug);
            }}
            className="on-dark btn-primary-dark group inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold"
          >
            <span>Open {nextProject.title}</span>
            <BookOpen
              className="h-4 w-4 text-[color:var(--color-accent-on-dark)] transition-transform duration-200 group-hover:scale-110"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </article>
  );
}
