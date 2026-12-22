import { useState } from "react";
import { Check, Copy, Send } from "lucide-react";
import { profile } from "@/data/portfolio";
import { SocialIcon } from "@/components/SocialIcon";

export function ContactFooter({ onGoHome }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback for restricted clipboard contexts
      const input = document.createElement("input");
      input.value = profile.email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <div
      id="contact"
      className="bg-[color:var(--color-surface-subtle)] scroll-mt-20"
    >
      {/* Centered high-focus closing invitation */}
      <section
        aria-labelledby="contact-heading"
        className="py-20 md:py-28 lg:py-32"
      >
        <div className="page-container flex flex-col items-center text-center">
          <span className="surface-chip inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium text-[color:var(--color-ink)] mb-6">
            <span
              className="status-dot h-2 w-2 rounded-full bg-[color:var(--color-status-ok)]"
              aria-hidden="true"
            />
            {profile.availability.label}
          </span>

          <h2
            id="contact-heading"
            className="font-[family-name:var(--font-display)] font-black uppercase tracking-[-0.03em] leading-[1.02] text-[clamp(2.25rem,5.2vw,4rem)] text-[color:var(--color-ink)] max-w-[16ch]"
          >
            Have a role or project in mind?
          </h2>

          <p className="mt-5 text-base md:text-lg leading-[1.6] text-[color:var(--color-muted)] max-w-[46ch]">
            Let&apos;s build something clear and genuinely useful. Reach out for
            internships, junior roles, or thoughtful collaborations.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
            <a
              href={`mailto:${profile.email}`}
              className="on-dark btn-primary-dark group inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold"
            >
              <span>Email me</span>
              <Send
                className="h-4 w-4 text-[color:var(--color-accent-on-dark)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="surface-pill inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold text-[color:var(--color-ink)]"
            >
              {copied ? (
                <>
                  <Check
                    className="h-4 w-4 text-[color:var(--color-status-ok)]"
                    aria-hidden="true"
                  />
                  <span>Email copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy email</span>
                </>
              )}
            </button>
          </div>

          <p className="mt-5 text-sm font-medium text-[color:var(--color-muted)]">
            {profile.email} — {profile.location}
          </p>

          <span className="sr-only" aria-live="polite">
            {copied ? `${profile.email} copied to clipboard.` : ""}
          </span>
        </div>
      </section>

      {/* Unified pill footer */}
      <footer className="border-t border-[color:var(--stroke-divider)] py-8">
        <div className="page-container flex flex-col md:flex-row items-center justify-between gap-5">
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onGoHome();
            }}
            className="on-dark btn-primary-dark inline-flex h-11 items-center gap-2.5 rounded-full pl-1.5 pr-5 text-sm font-semibold"
          >
            <img
              src="/media/portrait-avatar.webp"
              alt=""
              width="32"
              height="32"
              loading="eager"
              decoding="sync"
              className="h-8 w-8 rounded-full object-cover object-top"
            />
            <span>{profile.fullName}</span>
          </a>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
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
                  className="surface-pill inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium text-[color:var(--color-ink)]"
                >
                  <SocialIcon name={social.icon} className="h-4 w-4 shrink-0" />
                  <span>{social.label}</span>
                </a>
              );
            })}
          </div>

          <p className="text-[13px] font-medium text-[color:var(--color-muted)]">
            © 2026 {profile.fullName}
          </p>
        </div>
      </footer>
    </div>
  );
}
