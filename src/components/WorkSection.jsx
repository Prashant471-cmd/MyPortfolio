import { BookOpen } from "lucide-react";
import { projects } from "@/data/portfolio";

function ProjectMedia({ project }) {
  if (project.layout === "desktop") {
    return (
      <div className="w-full h-full p-5 sm:p-6 md:p-7 flex items-center justify-center">
        <div className="w-full overflow-hidden rounded-[8px] border border-[color:var(--color-ink)]/10 bg-[color:var(--color-surface)] shadow-[0_14px_30px_rgba(23,23,23,0.12)] transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-1 group-hover:scale-[1.015]">
          <img
            src={project.cardImages[0]}
            alt={`${project.title} main dashboard interface`}
            width="1360"
            height="626"
            loading="eager"
            decoding="sync"
            className="w-full aspect-[16/9] object-cover object-top"
          />
        </div>
      </div>
    );
  }

  if (project.layout === "dual-web") {
    return (
      <div className="w-full h-full px-6 sm:px-8 pt-6 sm:pt-8 pb-0 flex items-end justify-center gap-4 overflow-hidden">
        <div className="w-[46%] max-w-[230px] overflow-hidden rounded-t-[10px] border border-b-0 border-white/10 bg-[#0b0b0c] shadow-[0_16px_32px_rgba(0,0,0,0.22)] transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-1.5">
          <img
            src={project.cardImages[0]}
            alt={`${project.title} home screen`}
            width="700"
            height="867"
            loading="eager"
            decoding="sync"
            className="w-full h-auto block"
          />
        </div>
        <div className="w-[46%] max-w-[230px] translate-y-4 overflow-hidden rounded-t-[10px] border border-b-0 border-white/10 bg-[#0b0b0c] shadow-[0_16px_32px_rgba(0,0,0,0.22)] transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-y-1">
          <img
            src={project.cardImages[1]}
            alt={`${project.title} browse and search screen`}
            width="716"
            height="867"
            loading="eager"
            decoding="sync"
            className="w-full h-auto block"
          />
        </div>
      </div>
    );
  }

  // dual-phone composition: 2 large readable phones instead of 4 tiny ones
  return (
    <div className="w-full h-full px-6 pt-6 sm:pt-7 pb-3 flex items-center justify-center gap-4 sm:gap-6 overflow-hidden">
      <img
        src={project.cardImages[0]}
        alt={`${project.title} primary mobile screen`}
        width="395"
        height="820"
        loading="eager"
        decoding="sync"
        className="h-[88%] w-auto object-contain drop-shadow-[0_16px_26px_rgba(23,23,23,0.18)] -rotate-2 transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-1 group-hover:-rotate-3"
      />
      <img
        src={project.cardImages[1]}
        alt={`${project.title} secondary mobile screen`}
        width="395"
        height="820"
        loading="eager"
        decoding="sync"
        className="h-[88%] w-auto object-contain translate-y-2 drop-shadow-[0_16px_26px_rgba(23,23,23,0.18)] rotate-2 transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-0.5 group-hover:rotate-3"
      />
    </div>
  );
}

export function WorkSection({ onOpenProject }) {
  return (
    <section
      id="work"
      aria-labelledby="work-heading"
      className="py-16 md:py-24 lg:py-28 border-b border-[color:var(--stroke-divider)]"
    >
      <div className="page-container">
        {/* Heading row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 md:mb-14">
          <div className="space-y-2">
            <h2
              id="work-heading"
              className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.6vw,3rem)] font-extrabold leading-[1.06] tracking-[-0.03em]"
            >
              Selected work
            </h2>
            <p className="text-base text-[color:var(--color-muted)] max-w-[46ch]">
              Four real projects across college dashboards, mobile apps, and a
              live React music player.
            </p>
          </div>
          <p className="text-sm font-medium text-[color:var(--color-muted)] tabular-nums shrink-0 whitespace-nowrap">
            Showing {projects.length} case studies
          </p>
        </div>

        {/* 2-col desktop & tablet grid, 1-col mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 lg:gap-x-8 gap-y-12 lg:gap-y-14">
          {projects.map((project) => (
            <article key={project.slug} className="group flex flex-col h-full">
              <a
                href={`#/work/${project.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onOpenProject(project.slug);
                }}
                aria-label={`View case study: ${project.title}, ${project.role}`}
                className="flex flex-col h-full rounded-[12px] focus-visible:outline-offset-4"
              >
                {/* Neutral 16:10 frame with soft stroke & ambient shadow */}
                <div className="surface-frame aspect-[16/10] w-full rounded-[14px] overflow-hidden">
                  <ProjectMedia project={project} />
                </div>

                {/* Tight Gestalt text group underneath */}
                <div className="pt-4 flex flex-col gap-2 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-[family-name:var(--font-display)] text-[clamp(1.25rem,1.8vw,1.5rem)] font-bold leading-snug tracking-[-0.02em] text-[color:var(--color-ink)] group-hover:text-[color:var(--color-accent-text)] transition-colors">
                      {project.title}
                    </h3>
                    <span className="text-sm font-medium text-[color:var(--color-muted)] tabular-nums shrink-0">
                      {project.year}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-[color:var(--color-muted)]">
                    Role: {project.role}
                  </p>

                  <div className="pt-0.5">
                    {project.outcomeIsPlaceholder ? (
                      <span className="placeholder-note">
                        [PLACEHOLDER] {project.outcomeSummary}
                      </span>
                    ) : (
                      <p className="text-sm text-[color:var(--color-ink)]">
                        {project.outcomeSummary}
                      </p>
                    )}
                  </div>

                  <span className="mt-auto pt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--color-accent-text)]">
                    <span>View case study</span>
                    <BookOpen
                      className="h-4 w-4 transition-transform duration-200 group-hover:scale-110"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
