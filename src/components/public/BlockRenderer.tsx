import Link from "next/link";
import { BookOpen } from "lucide-react";
import type { PageBlock } from "@/lib/validators/blocks";
import { sanitizeRichText } from "@/lib/sanitize-html";
import { IconGlyph } from "./IconGlyph";
import { CopyEmailButton } from "./PublicFooter";
import { SkillsAccordionBlock } from "./SkillsAccordionBlock";
import { ContactFormBlock } from "./ContactFormBlock";
import { SectionReveal } from "@/components/soft-ui/SectionReveal";
import { PillCarousel } from "@/components/soft-ui/PillCarousel";

interface CaseStudyCard {
  slug: string;
  title: string;
  year: string;
  role: string;
  cardLayout: "desktop" | "dual-web" | "dual-phone";
  cardImagesJson: Array<{ url: string; alt: string; width?: number; height?: number }>;
  outcomeSummary: string;
  outcomeIsPlaceholder: boolean;
  featured: boolean;
}

interface SocialItem {
  id: string;
  label: string;
  href: string;
  iconName: string;
  placement: "hero" | "footer" | "both";
}

function CaseStudyCardMedia({ project }: { project: CaseStudyCard }) {
  const imgs = project.cardImagesJson ?? [];
  if (imgs.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-sm font-medium text-[color:var(--color-muted)]">
        Preview image pending
      </div>
    );
  }
  if (project.cardLayout === "desktop") {
    return (
      <div className="w-full h-full p-4 sm:p-5 md:p-6 flex items-center justify-center">
        <div className="w-full overflow-hidden rounded-[12px] bg-[color:var(--nm-surface-raised)] shadow-[var(--nm-elev-3)] transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-1 group-hover:scale-[1.015]">
          <img
            src={imgs[0].url}
            alt={imgs[0].alt || `${project.title} screenshot`}
            className="w-full h-auto block"
          />
        </div>
      </div>
    );
  }
  if (project.cardLayout === "dual-web") {
    return (
      <div className="w-full h-full px-6 sm:px-8 pt-6 sm:pt-8 pb-0 flex items-end justify-center gap-4 overflow-hidden">
        <div className="w-[46%] max-w-[230px] overflow-hidden rounded-t-[12px] bg-[#0b0b0c] shadow-[0_16px_32px_rgba(0,0,0,0.22)] transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-1.5">
          <img src={imgs[0].url} alt={imgs[0].alt} className="w-full h-auto block" />
        </div>
        {imgs[1] && (
          <div className="w-[46%] max-w-[230px] translate-y-4 overflow-hidden rounded-t-[12px] bg-[#0b0b0c] shadow-[0_16px_32px_rgba(0,0,0,0.22)] transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-y-1">
            <img src={imgs[1].url} alt={imgs[1].alt} className="w-full h-auto block" />
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="w-full h-full px-6 pt-6 sm:pt-7 pb-3 flex items-center justify-center gap-4 sm:gap-6 overflow-hidden">
      <img
        src={imgs[0].url}
        alt={imgs[0].alt}
        className="h-[88%] w-auto object-contain drop-shadow-[0_16px_26px_rgba(29,29,31,0.18)] -rotate-2 transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-1 group-hover:-rotate-3"
      />
      {imgs[1] && (
        <img
          src={imgs[1].url}
          alt={imgs[1].alt}
          className="h-[88%] w-auto object-contain translate-y-2 drop-shadow-[0_16px_26px_rgba(29,29,31,0.18)] rotate-2 transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-0.5 group-hover:rotate-3"
        />
      )}
    </div>
  );
}

export function BlockRenderer({
  blocks,
  caseStudies,
  socials,
  settings,
}: {
  blocks: PageBlock[];
  caseStudies: CaseStudyCard[];
  socials: SocialItem[];
  settings: {
    email: string;
    location: string;
    availabilityLabel: string;
    availabilityEnabled: boolean;
    fullName?: string;
  };
}) {
  const heroSocials = socials.filter((s) => s.placement === "hero" || s.placement === "both");

  return (
    <>
      {blocks
        .filter((b) => b.visible !== false)
        .map((block) => {
          switch (block.type) {
            case "hero":
              return (
                <section
                  key={block.id}
                  id="top"
                  aria-labelledby="hero-heading"
                  className="relative pt-6 md:pt-8 lg:pt-10 overflow-x-clip"
                >
                  <div className="page-container">
                    {settings.availabilityEnabled && settings.availabilityLabel && (
                      <div className="flex justify-start md:justify-center lg:hidden mb-4">
                        <span className="surface-chip inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[color:var(--color-ink)]">
                          <span
                            className="status-dot h-2 w-2 rounded-full bg-[color:var(--color-status-ok)]"
                            aria-hidden="true"
                          />
                          {settings.availabilityLabel}
                        </span>
                      </div>
                    )}

                    <h1
                      id="hero-heading"
                      className="font-[family-name:var(--font-display)] font-black uppercase leading-[0.9] tracking-[-0.04em] text-center select-none flex flex-col md:flex-row md:items-baseline md:justify-center md:gap-x-[0.2em] text-[clamp(2.35rem,12.2vw,4.5rem)] md:text-[clamp(4.1rem,9.2vw,8.3rem)] relative z-0 max-w-full"
                    >
                      <span className="wordmark-outline">{block.data.firstName}</span>{" "}
                      <span className="wordmark-solid">{block.data.lastName}</span>
                    </h1>

                    <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-y-8 lg:gap-x-6 mt-3 md:-mt-5 lg:-mt-11">
                      <div className="order-1 lg:order-2 lg:col-span-4 flex justify-center relative z-10 pointer-events-none">
                        <img
                          src={block.data.portraitUrl}
                          srcSet={
                            block.data.portraitSmUrl
                              ? `${block.data.portraitSmUrl} 531w, ${block.data.portraitUrl} 859w`
                              : undefined
                          }
                          sizes="(max-width: 767px) 78vw, (max-width: 1023px) 360px, 400px"
                          width={859}
                          height={1100}
                          alt={block.data.portraitAlt}
                          fetchPriority="high"
                          className="portrait-mask w-[76vw] max-w-[290px] sm:max-w-[340px] lg:max-w-none lg:w-full h-auto object-contain object-bottom lg:translate-x-5"
                        />
                      </div>

                      <div className="order-2 lg:order-1 lg:col-span-4 pb-8 lg:pb-14 flex flex-col items-start gap-4">
                        <div className="space-y-2">
                          <p className="font-[family-name:var(--font-display)] text-[clamp(1.375rem,2.2vw,1.75rem)] font-bold leading-tight tracking-[-0.02em] text-[color:var(--color-ink)]">
                            {block.data.role}
                          </p>
                          <p className="text-base leading-[1.55] text-[color:var(--color-muted)] max-w-[34ch]">
                            {block.data.valueProp}
                          </p>
                        </div>

                        <Link
                          href={block.data.ctaHref}
                          className="nm-btn-primary group mt-2 inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full px-7 text-[15px] font-bold"
                        >
                          <span>{block.data.ctaLabel}</span>
                          <IconGlyph
                            name={block.data.ctaIcon || "layout-grid"}
                            className="h-4 w-4 transition-transform duration-200 group-hover:scale-110"
                          />
                        </Link>
                      </div>

                      <div className="order-3 lg:col-span-4 pb-10 lg:pb-14 flex flex-wrap lg:flex-col lg:items-end gap-2.5">
                        {heroSocials.map((social) => {
                          const isExternal = social.href.startsWith("http");
                          return (
                            <a
                              key={social.id}
                              href={social.href}
                              target={isExternal ? "_blank" : undefined}
                              rel={isExternal ? "noopener noreferrer" : undefined}
                              aria-label={isExternal ? `${social.label} (opens in new tab)` : social.label}
                              className="surface-pill inline-flex h-11 min-w-[128px] lg:min-w-[144px] items-center justify-center lg:justify-start gap-2.5 rounded-full px-5 text-sm font-medium text-[color:var(--color-ink)]"
                            >
                              <IconGlyph name={social.iconName} className="h-4 w-4 shrink-0" />
                              <span>{social.label}</span>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </section>
              );

            case "case_study_grid": {
              const list = block.data.onlyFeatured
                ? caseStudies.filter((c) => c.featured)
                : caseStudies;
              return (
                <SectionReveal
                  key={block.id}
                  id="work"
                  ariaLabelledBy={`heading-${block.id}`}
                  enabled={block.revealEnabled}
                  durationMs={block.revealDurationMs}
                  style={block.revealStyle}
                  className="py-16 md:py-24 lg:py-28 scroll-mt-20"
                >
                  <div className="page-container">
                    <div
                      data-reveal-item
                      style={{ ["--reveal-index" as string]: 0 }}
                      className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 md:mb-14"
                    >
                      <div className="space-y-2">
                        <h2
                          id={`heading-${block.id}`}
                          className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.6vw,3rem)] font-extrabold leading-[1.06] tracking-[-0.03em]"
                        >
                          {block.data.heading}
                        </h2>
                        {block.data.subtitle && (
                          <p className="text-base text-[color:var(--nm-muted)] max-w-[46ch]">
                            {block.data.subtitle}
                          </p>
                        )}
                      </div>
                      {block.data.showCount && (
                        <p className="text-sm font-medium text-[color:var(--nm-muted)] tabular-nums shrink-0 whitespace-nowrap">
                          Showing {list.length} case {list.length === 1 ? "study" : "studies"}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 lg:gap-x-8 gap-y-12 lg:gap-y-14">
                      {list.map((project, idx) => (
                        <article
                          key={project.slug}
                          data-reveal-item
                          style={{ ["--reveal-index" as string]: idx + 1 }}
                          className="group flex flex-col h-full"
                        >
                          <Link
                            href={`/work/${project.slug}`}
                            className="flex flex-col h-full rounded-[22px]"
                          >
                            <div className="surface-frame aspect-[16/10] w-full rounded-[22px] overflow-hidden">
                              <CaseStudyCardMedia project={project} />
                            </div>
                            <div className="pt-5 flex flex-col gap-2 flex-1">
                              <div className="flex items-baseline justify-between gap-3">
                                <h3 className="font-[family-name:var(--font-display)] text-[clamp(1.25rem,1.8vw,1.5rem)] font-bold leading-snug tracking-[-0.02em] text-[color:var(--nm-ink)] group-hover:text-[color:var(--nm-accent-text)] transition-colors">
                                  {project.title}
                                </h3>
                                <span className="text-sm font-medium text-[color:var(--nm-muted)] tabular-nums shrink-0">
                                  {project.year}
                                </span>
                              </div>
                              <p className="text-sm font-medium text-[color:var(--nm-muted)]">
                                Role: {project.role}
                              </p>
                              <div className="pt-0.5">
                                {project.outcomeIsPlaceholder ? (
                                  <span className="placeholder-note">
                                    [PLACEHOLDER] {project.outcomeSummary}
                                  </span>
                                ) : (
                                  <p className="text-sm text-[color:var(--nm-ink)]">
                                    {project.outcomeSummary}
                                  </p>
                                )}
                              </div>
                              <span className="mt-auto pt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[color:var(--nm-accent-text)]">
                                <span>View case study</span>
                                <BookOpen className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
                              </span>
                            </div>
                          </Link>
                        </article>
                      ))}
                    </div>
                  </div>
                </SectionReveal>
              );
            }

            case "skills":
              return (
                <SkillsAccordionBlock
                  key={block.id}
                  heading={block.data.heading}
                  subtitle={block.data.subtitle}
                  items={block.data.items}
                  revealEnabled={block.revealEnabled}
                  revealDurationMs={block.revealDurationMs}
                  revealStyle={block.revealStyle}
                />
              );

            case "about":
              return (
                <SectionReveal
                  key={block.id}
                  id="about"
                  ariaLabelledBy={`heading-${block.id}`}
                  enabled={block.revealEnabled}
                  durationMs={block.revealDurationMs}
                  style={block.revealStyle}
                  className="py-16 md:py-24 lg:py-28 scroll-mt-20"
                >
                  <div className="page-container">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-10 items-start">
                      <div
                        data-reveal-item
                        style={{ ["--reveal-index" as string]: 0 }}
                        className="lg:col-span-5 space-y-6"
                      >
                        <h2
                          id={`heading-${block.id}`}
                          className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.6vw,3rem)] font-extrabold leading-[1.06] tracking-[-0.03em]"
                        >
                          {block.data.heading}
                        </h2>
                        {block.data.lead && (
                          <p className="font-[family-name:var(--font-display)] text-[clamp(1.125rem,1.6vw,1.375rem)] font-bold leading-snug text-[color:var(--nm-ink)] max-w-[38ch]">
                            {block.data.lead}
                          </p>
                        )}
                        <div className="space-y-4 text-base leading-[1.6] text-[color:var(--nm-muted)] max-w-[60ch]">
                          {block.data.paragraphs.map((p, idx) => (
                            <p key={idx}>{p}</p>
                          ))}
                        </div>
                        {block.data.resumeUrl ? (
                          <a
                            href={block.data.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="nm-btn inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold text-[color:var(--nm-ink)]"
                          >
                            {block.data.resumeLabel || "Download Resume"}
                          </a>
                        ) : block.data.resumeLabel ? (
                          <div className="pt-1">
                            <span className="placeholder-note">{block.data.resumeLabel}</span>
                          </div>
                        ) : null}

                        {block.data.skills.length > 0 && (
                          <div className="pt-4 space-y-3">
                            <h3 className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[color:var(--nm-ink)]">
                              {block.data.skillsTitle}
                            </h3>
                            <ul className="flex flex-wrap gap-2.5 list-none p-0 m-0">
                              {block.data.skills.map((skill) => (
                                <li
                                  key={skill}
                                  className="nm-chip rounded-full px-3.5 py-1.5 text-sm font-medium text-[color:var(--nm-ink)]"
                                >
                                  {skill}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      <div
                        data-reveal-item
                        style={{ ["--reveal-index" as string]: 1 }}
                        className="lg:col-span-6 lg:col-start-7 flex flex-col justify-between gap-10"
                      >
                        {block.data.timeline.length > 0 && (
                          <div className="space-y-4">
                            {block.data.timeline.map((item) => (
                              <div
                                key={`${item.title}-${item.date}`}
                                className="nm-card rounded-[20px] p-5 md:p-6 grid grid-cols-1 sm:grid-cols-12 gap-y-2 sm:gap-x-6 items-baseline"
                              >
                                <span className="sm:col-span-4 text-sm font-medium text-[color:var(--nm-muted)] tabular-nums">
                                  {item.date}
                                </span>
                                <div className="sm:col-span-8 space-y-1">
                                  <h3 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.015em] text-[color:var(--nm-ink)]">
                                    {item.title}
                                  </h3>
                                  <p className="text-sm font-medium text-[color:var(--nm-muted)]">
                                    {item.org}
                                  </p>
                                  {item.note && (
                                    <p className="pt-2 text-sm leading-[1.6] text-[color:var(--nm-muted)] max-w-[46ch]">
                                      {item.note}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {block.data.certifications.length > 0 && (
                          <div className="space-y-3">
                            <h3 className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[color:var(--nm-ink)]">
                              {block.data.certificationsTitle}
                            </h3>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 list-none p-0 m-0">
                              {block.data.certifications.map((cert) => (
                                <li
                                  key={cert.title}
                                  className="nm-card rounded-[18px] p-5 space-y-0.5 hover:shadow-[var(--nm-elev-3)]"
                                >
                                  <p className="text-sm font-semibold text-[color:var(--nm-ink)]">
                                    {cert.title}
                                  </p>
                                  <p className="text-[13px] text-[color:var(--nm-muted)]">
                                    {cert.issuer}
                                  </p>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {block.data.stackGroups.length > 0 && (
                          <div className="nm-card-pressed grid grid-cols-1 sm:grid-cols-3 gap-6 rounded-[20px] p-6">
                            {block.data.stackGroups.map((g) => (
                              <div key={g.label} className="space-y-1">
                                <h3 className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[color:var(--nm-ink)]">
                                  {g.label}
                                </h3>
                                <p className="text-sm leading-[1.55] text-[color:var(--nm-muted)]">
                                  {g.items}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </SectionReveal>
              );

            case "experience_timeline":
              return (
                <SectionReveal
                  key={block.id}
                  enabled={block.revealEnabled}
                  durationMs={block.revealDurationMs}
                  style={block.revealStyle}
                  className="py-16 md:py-24"
                >
                  <div className="page-container">
                    <h2 className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.4vw,2.75rem)] font-extrabold mb-3">
                      {block.data.heading}
                    </h2>
                    {block.data.subtitle && (
                      <p className="text-base text-[color:var(--nm-muted)] mb-10 max-w-[54ch]">
                        {block.data.subtitle}
                      </p>
                    )}
                    <div className="space-y-4">
                      {block.data.items.map((item, idx) => (
                        <div key={idx} className="nm-card rounded-[20px] p-6 grid grid-cols-1 sm:grid-cols-12 gap-3">
                          <span className="sm:col-span-3 text-sm font-medium text-[color:var(--nm-muted)] tabular-nums">
                            {item.date}
                          </span>
                          <div className="sm:col-span-9 space-y-1">
                            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                              {item.title}
                            </h3>
                            <p className="text-sm font-medium text-[color:var(--nm-muted)]">
                              {item.org}
                            </p>
                            {item.note && (
                              <p className="text-sm text-[color:var(--nm-muted)] max-w-[60ch]">
                                {item.note}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </SectionReveal>
              );

            case "testimonials":
              return (
                <SectionReveal
                  key={block.id}
                  enabled={block.revealEnabled}
                  durationMs={block.revealDurationMs}
                  style={block.revealStyle}
                  className="py-16 md:py-24"
                >
                  <div className="page-container">
                    <h2 className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.4vw,2.75rem)] font-extrabold mb-10">
                      {block.data.heading}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {block.data.items.map((item, idx) => (
                        <blockquote key={idx} className="nm-card-stacked rounded-[22px] p-6 md:p-8 m-0 space-y-4">
                          <p className="text-base leading-[1.65] text-[color:var(--nm-ink)]">
                            &ldquo;{item.quote}&rdquo;
                          </p>
                          <footer className="text-sm">
                            <span className="font-semibold text-[color:var(--nm-ink)]">{item.author}</span>
                            {item.role && (
                              <span className="text-[color:var(--nm-muted)]"> — {item.role}</span>
                            )}
                          </footer>
                        </blockquote>
                      ))}
                    </div>
                  </div>
                </SectionReveal>
              );

            case "logos_clients":
              return (
                <SectionReveal
                  key={block.id}
                  enabled={block.revealEnabled}
                  durationMs={block.revealDurationMs}
                  style={block.revealStyle}
                  className="py-14 md:py-20"
                >
                  <div className="page-container space-y-6">
                    <h2 className="text-sm font-semibold text-[color:var(--nm-muted)] text-center">
                      {block.data.heading}
                    </h2>
                    <div className="flex flex-wrap items-center justify-center gap-4">
                      {block.data.items.map((item, idx) => (
                        <div key={idx} className="nm-chip rounded-full px-5 py-2.5 text-sm font-semibold">
                          {item.name}
                        </div>
                      ))}
                    </div>
                  </div>
                </SectionReveal>
              );

            case "gallery":
              return (
                <SectionReveal
                  key={block.id}
                  enabled={block.revealEnabled}
                  durationMs={block.revealDurationMs}
                  style={block.revealStyle}
                  className="py-16 md:py-24"
                >
                  <div className="page-container space-y-8">
                    {block.data.heading && (
                      <h2 className="font-[family-name:var(--font-display)] text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold">
                        {block.data.heading}
                      </h2>
                    )}
                    <PillCarousel
                      slides={block.data.images}
                      label={block.data.heading || "Image gallery"}
                      autoplay={block.data.autoplay ?? true}
                      intervalMs={block.data.intervalMs ?? 2000}
                      transition={block.data.transition ?? "fade"}
                    />
                  </div>
                </SectionReveal>
              );

            case "rich_text":
              return (
                <SectionReveal
                  key={block.id}
                  enabled={block.revealEnabled}
                  durationMs={block.revealDurationMs}
                  style={block.revealStyle}
                  className="py-14 md:py-20"
                >
                  <div className="page-container max-w-[74ch] space-y-4">
                    {block.data.heading && (
                      <h2 className="font-[family-name:var(--font-display)] text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold">
                        {block.data.heading}
                      </h2>
                    )}
                    <div
                      className="space-y-4 text-base leading-[1.7] text-[color:var(--nm-muted)] [&_a]:text-[color:var(--nm-accent-text)] [&_a]:underline [&_strong]:text-[color:var(--nm-ink)] [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6"
                      dangerouslySetInnerHTML={{ __html: sanitizeRichText(block.data.html) }}
                    />
                  </div>
                </SectionReveal>
              );

            case "cta":
              return (
                <SectionReveal
                  key={block.id}
                  id="contact"
                  ariaLabelledBy={`heading-${block.id}`}
                  enabled={block.revealEnabled}
                  durationMs={block.revealDurationMs}
                  style={block.revealStyle}
                  className="bg-[color:var(--nm-surface-subtle)] py-20 md:py-28 lg:py-32 scroll-mt-20"
                >
                  <div className="page-container flex flex-col items-center text-center">
                    {block.data.showAvailability &&
                      settings.availabilityEnabled &&
                      settings.availabilityLabel && (
                        <span className="nm-chip inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium text-[color:var(--nm-ink)] mb-6">
                          <span
                            className="status-dot h-2 w-2 rounded-full bg-[color:var(--nm-status-ok)]"
                            aria-hidden="true"
                          />
                          {settings.availabilityLabel}
                        </span>
                      )}

                    <h2
                      id={`heading-${block.id}`}
                      className="font-[family-name:var(--font-display)] font-black uppercase tracking-[-0.03em] leading-[1.02] text-[clamp(2.25rem,5.2vw,4rem)] text-[color:var(--nm-ink)] max-w-[16ch]"
                    >
                      {block.data.heading}
                    </h2>

                    {block.data.body && (
                      <p className="mt-5 text-base md:text-lg leading-[1.6] text-[color:var(--nm-muted)] max-w-[46ch]">
                        {block.data.body}
                      </p>
                    )}

                    <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
                      <a
                        href={block.data.primaryHref}
                        className="nm-btn-primary group inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-bold"
                      >
                        <span>{block.data.primaryLabel}</span>
                        <IconGlyph
                          name={block.data.primaryIcon || "send"}
                          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </a>
                      {block.data.showCopyEmail && <CopyEmailButton email={settings.email} />}
                    </div>

                    <p className="mt-5 text-sm font-medium text-[color:var(--nm-muted)]">
                      {settings.email} — {settings.location}
                    </p>
                  </div>
                </SectionReveal>
              );

            case "contact_form":
              return (
                <ContactFormBlock
                  key={block.id}
                  heading={block.data.heading}
                  subtitle={block.data.subtitle}
                  submitLabel={block.data.submitLabel}
                  revealEnabled={block.revealEnabled}
                  revealDurationMs={block.revealDurationMs}
                  revealStyle={block.revealStyle}
                />
              );

            case "faq":
              return (
                <SectionReveal
                  key={block.id}
                  enabled={block.revealEnabled}
                  durationMs={block.revealDurationMs}
                  style={block.revealStyle}
                  className="py-16 md:py-24"
                >
                  <div className="page-container max-w-[800px] space-y-8">
                    <h2 className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.4vw,2.75rem)] font-extrabold">
                      {block.data.heading}
                    </h2>
                    <div className="space-y-4">
                      {block.data.items.map((item, idx) => (
                        <details key={idx} className="nm-card rounded-[20px] p-5 md:p-6 group">
                          <summary className="cursor-pointer font-[family-name:var(--font-display)] text-lg font-bold text-[color:var(--nm-ink)]">
                            {item.question}
                          </summary>
                          <p className="mt-3 text-base leading-[1.6] text-[color:var(--nm-muted)] max-w-[64ch]">
                            {item.answer}
                          </p>
                        </details>
                      ))}
                    </div>
                  </div>
                </SectionReveal>
              );

            case "custom_block":
              return (
                <SectionReveal
                  key={block.id}
                  enabled={block.revealEnabled}
                  durationMs={block.revealDurationMs}
                  style={block.revealStyle}
                  className="py-16 md:py-24"
                >
                  <div className="page-container">
                    <div className="nm-card rounded-[24px] p-8 md:p-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                      <div className={`${block.data.imageUrl ? "md:col-span-7" : "md:col-span-12"} space-y-4`}>
                        {block.data.badge && (
                          <span className="placeholder-note">{block.data.badge}</span>
                        )}
                        <h2 className="font-[family-name:var(--font-display)] text-[clamp(1.75rem,3vw,2.5rem)] font-extrabold">
                          {block.data.heading}
                        </h2>
                        {block.data.bodyHtml && (
                          <div
                            className="text-base leading-[1.65] text-[color:var(--nm-muted)] max-w-[60ch] [&_a]:text-[color:var(--nm-accent-text)] [&_a]:underline"
                            dangerouslySetInnerHTML={{
                              __html: sanitizeRichText(block.data.bodyHtml),
                            }}
                          />
                        )}
                        {block.data.ctaLabel && block.data.ctaHref && (
                          <Link
                            href={block.data.ctaHref}
                            className="nm-btn-primary inline-flex h-11 items-center rounded-full px-6 text-sm font-bold"
                          >
                            {block.data.ctaLabel}
                          </Link>
                        )}
                      </div>
                      {block.data.imageUrl && (
                        <div className="md:col-span-5">
                          <img
                            src={block.data.imageUrl}
                            alt={block.data.imageAlt || block.data.heading}
                            className="w-full h-auto rounded-[18px] shadow-[var(--nm-elev-3)]"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </SectionReveal>
              );

            default:
              return null;
          }
        })}
    </>
  );
}
