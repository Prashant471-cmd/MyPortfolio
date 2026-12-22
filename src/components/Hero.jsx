import { LayoutGrid } from "lucide-react";
import { profile } from "@/data/portfolio";
import { SocialIcon } from "@/components/SocialIcon";

export function Hero({ onExploreWork }) {
  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="relative pt-6 md:pt-8 lg:pt-10 border-b border-[color:var(--stroke-divider)] overflow-x-clip"
    >
      <div className="page-container">
        {/* Availability badge on mobile & tablet (< lg, since desktop shows it in header) */}
        <div className="flex justify-start md:justify-center lg:hidden mb-4">
          <span className="surface-chip inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[color:var(--color-ink)]">
            <span
              className="status-dot h-2 w-2 rounded-full bg-[color:var(--color-status-ok)]"
              aria-hidden="true"
            />
            {profile.availability.label}
          </span>
        </div>

        {/* Giant two-tone architectural wordmark — instantly readable on frame 1 */}
        <h1
          id="hero-heading"
          className="font-[family-name:var(--font-display)] font-black uppercase leading-[0.9] tracking-[-0.04em] text-center select-none flex flex-col md:flex-row md:items-baseline md:justify-center md:gap-x-[0.2em] text-[clamp(2.35rem,12.2vw,4.5rem)] md:text-[clamp(4.1rem,9.2vw,8.3rem)] relative z-0 max-w-full"
        >
          <span className="wordmark-outline">{profile.firstName}</span>{" "}
          <span className="wordmark-solid">{profile.lastName}</span>
        </h1>

        {/* 12-column lower hero: Role & CTA left · Overlapping Portrait center · Social pills right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-y-8 lg:gap-x-6 mt-3 md:-mt-5 lg:-mt-11">
          {/* Portrait — sits first on mobile right beneath wordmark, center cols 5–8 on desktop */}
          <div className="order-1 lg:order-2 lg:col-span-4 flex justify-center relative z-10 pointer-events-none">
            <img
              src="/media/portrait-hero.webp"
              srcSet="/media/portrait-hero-sm.webp 531w, /media/portrait-hero.webp 859w"
              sizes="(max-width: 767px) 78vw, (max-width: 1023px) 360px, 400px"
              width="859"
              height="1100"
              alt={`Portrait of ${profile.fullName}, UI/UX designer and front-end developer`}
              fetchPriority="high"
              decoding="sync"
              className="portrait-mask w-[76vw] max-w-[290px] sm:max-w-[340px] lg:max-w-none lg:w-full h-auto object-contain object-bottom lg:translate-x-5"
            />
          </div>

          {/* Left anchor: Role, 1-line value prop, single primary CTA */}
          <div className="order-2 lg:order-1 lg:col-span-4 pb-8 lg:pb-14 flex flex-col items-start gap-4">
            <div className="space-y-2">
              <p className="font-[family-name:var(--font-display)] text-[clamp(1.375rem,2.2vw,1.75rem)] font-bold leading-tight tracking-[-0.02em] text-[color:var(--color-ink)]">
                {profile.role}
              </p>
              <p className="text-base leading-[1.55] text-[color:var(--color-muted)] max-w-[34ch]">
                {profile.valueProp}
              </p>
            </div>

            <a
              href="#work"
              onClick={(e) => {
                e.preventDefault();
                onExploreWork();
              }}
              className="on-dark btn-primary-dark group mt-2 inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold"
            >
              <span>View my work</span>
              <LayoutGrid
                className="h-4 w-4 text-[color:var(--color-accent-on-dark)] transition-transform duration-200 group-hover:scale-110"
                aria-hidden="true"
              />
            </a>
          </div>

          {/* Right anchor: Clean social pill stack */}
          <div className="order-3 lg:col-span-4 pb-10 lg:pb-14 flex flex-wrap lg:flex-col lg:items-end gap-2.5">
            {profile.socials.map((social) => {
              const isExternal = social.href.startsWith("http");
              return (
                <a
                  key={social.label}
                  href={social.href}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noreferrer" : undefined}
                  aria-label={
                    isExternal
                      ? `${profile.fullName} on ${social.label} (opens in new tab)`
                      : `Email ${profile.email}`
                  }
                  className="surface-pill inline-flex h-11 min-w-[128px] lg:min-w-[144px] items-center justify-center lg:justify-start gap-2.5 rounded-full px-5 text-sm font-medium text-[color:var(--color-ink)]"
                >
                  <SocialIcon
                    name={social.icon}
                    className="h-4 w-4 text-[color:var(--color-ink)] shrink-0"
                  />
                  <span>{social.label}</span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
