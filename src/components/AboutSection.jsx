import {
  certifications,
  profile,
  skillsList,
  stackGroups,
  timeline,
} from "@/data/portfolio";

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="py-16 md:py-24 lg:py-28 border-b border-[color:var(--stroke-divider)]"
    >
      <div className="page-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-10 items-start">
          {/* Left column: About story + core design skills */}
          <div className="lg:col-span-5 space-y-6">
            <h2
              id="about-heading"
              className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.6vw,3rem)] font-extrabold leading-[1.06] tracking-[-0.03em]"
            >
              About &amp; journey
            </h2>

            <p className="font-[family-name:var(--font-display)] text-[clamp(1.125rem,1.6vw,1.375rem)] font-bold leading-snug text-[color:var(--color-ink)] max-w-[38ch]">
              {profile.about.heading}
            </p>

            <div className="space-y-4 text-base leading-[1.6] text-[color:var(--color-muted)] max-w-[60ch]">
              {profile.about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="pt-1">
              <span className="placeholder-note">
                {profile.about.resumePlaceholder}
              </span>
            </div>

            {/* Scannable skill pills */}
            <div className="pt-4 space-y-3">
              <h3 className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[color:var(--color-ink)]">
                Core focus areas
              </h3>
              <ul className="flex flex-wrap gap-2 list-none p-0 m-0">
                {skillsList.map((skill) => (
                  <li
                    key={skill}
                    className="surface-chip rounded-full px-3.5 py-1.5 text-sm font-medium text-[color:var(--color-ink)]"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right column: Education timeline + technical stack */}
          <div className="lg:col-span-6 lg:col-start-7 flex flex-col justify-between gap-10">
            <div className="border-t border-[color:var(--stroke-divider)] divide-y divide-[color:var(--stroke-divider)]">
              {timeline.map((item) => (
                <div
                  key={item.title}
                  className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-y-2 sm:gap-x-6 items-baseline"
                >
                  <span className="sm:col-span-4 text-sm font-medium text-[color:var(--color-muted)] tabular-nums">
                    {item.date}
                  </span>
                  <div className="sm:col-span-8 space-y-1">
                    <h3 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.015em] text-[color:var(--color-ink)]">
                      {item.title}
                    </h3>
                    <p className="text-sm font-medium text-[color:var(--color-muted)]">
                      {item.org}
                    </p>
                    {item.note && (
                      <p className="pt-2 text-sm leading-[1.6] text-[color:var(--color-muted)] max-w-[46ch]">
                        {item.note}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <h3 className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[color:var(--color-ink)]">
                Certifications &amp; achievements
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 list-none p-0 m-0">
                {certifications.map((cert) => (
                  <li
                    key={cert.title}
                    className="surface-card rounded-[12px] p-4 space-y-0.5 hover:border-[color:var(--stroke-hover)] hover:shadow-[var(--shadow-md)]"
                  >
                    <p className="text-sm font-semibold text-[color:var(--color-ink)]">
                      {cert.title}
                    </p>
                    <p className="text-[13px] text-[color:var(--color-muted)]">
                      {cert.issuer}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="surface-card-muted grid grid-cols-1 sm:grid-cols-3 gap-6 rounded-[12px] p-6">
              {stackGroups.map((group) => (
                <div key={group.label} className="space-y-1">
                  <h3 className="font-[family-name:var(--font-sans)] text-sm font-semibold text-[color:var(--color-ink)]">
                    {group.label}
                  </h3>
                  <p className="text-sm leading-[1.55] text-[color:var(--color-muted)]">
                    {group.items}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
