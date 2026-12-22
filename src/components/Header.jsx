import { useEffect, useState } from "react";
import { Menu, MessageSquare, X } from "lucide-react";
import { profile, projects, capabilities } from "@/data/portfolio";

const navItems = [
  { id: "work", label: "Work", count: projects.length },
  { id: "process", label: "Process", count: capabilities.length },
  { id: "about", label: "About", count: null },
];

export function Header({ activeSlug, onNavigateSection, onGoHome }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleLink = (id) => {
    setMenuOpen(false);
    onNavigateSection(id);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled || menuOpen
          ? "bg-[color:var(--color-canvas)]/88 backdrop-blur-md border-b border-[color:var(--stroke-divider)] shadow-[var(--shadow-sm)]"
          : "bg-[color:var(--color-canvas)]/72 backdrop-blur-sm border-b border-transparent"
      }`}
    >
      <div className="page-container flex h-16 md:h-[72px] items-center justify-between gap-4">
        {/* Left zone: Brand mark + availability pill (desktop) */}
        <div className="flex items-center gap-3 min-w-0">
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              setMenuOpen(false);
              onGoHome();
            }}
            aria-label={`${profile.fullName} — back to home`}
            className="inline-flex h-11 items-center gap-0.5 font-[family-name:var(--font-display)] text-xl font-black tracking-[-0.05em] text-[color:var(--color-ink)] hover:opacity-80 transition-opacity whitespace-nowrap"
          >
            {profile.monogram}
            <span
              className="inline-block h-2 w-2 rounded-full bg-[color:var(--color-accent)] translate-y-[4px]"
              aria-hidden="true"
            />
          </a>

          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleLink("contact");
            }}
            className="surface-pill hidden lg:inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-medium text-[color:var(--color-ink)] whitespace-nowrap"
          >
            <span
              className="status-dot h-2 w-2 rounded-full bg-[color:var(--color-status-ok)] shrink-0"
              aria-hidden="true"
            />
            {profile.availability.label}
          </a>
        </div>

        {/* Center zone: ≤ 3 primary links (total nav items = 4 with Contact CTA) */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-8"
        >
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLink(item.id);
              }}
              aria-current={
                activeSlug && item.id === "work" ? "page" : undefined
              }
              className="group inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-[color:var(--color-ink)] hover:text-[color:var(--color-accent-text)] transition-colors whitespace-nowrap"
            >
              <span>{item.label}</span>
              {item.count !== null && (
                <span className="text-[12px] font-medium text-[color:var(--color-muted)] group-hover:text-[color:var(--color-accent-text)] transition-colors -translate-y-1 tabular-nums">
                  [{item.count}]
                </span>
              )}
            </a>
          ))}
        </nav>

        {/* Right zone: Contact CTA pill + Mobile menu toggle */}
        <div className="flex items-center gap-2">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleLink("contact");
            }}
            className="on-dark btn-primary-dark group inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold whitespace-nowrap"
          >
            <span>Contact</span>
            <MessageSquare
              className="h-4 w-4 transition-transform duration-200 group-hover:scale-110"
              aria-hidden="true"
            />
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="surface-pill inline-flex md:hidden h-11 w-11 items-center justify-center rounded-full text-[color:var(--color-ink)]"
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[color:var(--color-border)] bg-[color:var(--color-canvas)]"
        >
          <div className="page-container py-4 flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLink(item.id);
                }}
                className="flex min-h-[48px] items-center justify-between rounded-[12px] px-3 text-base font-semibold text-[color:var(--color-ink)] hover:bg-[color:var(--color-surface-subtle)] transition-colors"
              >
                <span>{item.label}</span>
                {item.count !== null && (
                  <span className="text-sm font-medium text-[color:var(--color-muted)] tabular-nums">
                    [{item.count}]
                  </span>
                )}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
