"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { IconGlyph } from "./IconGlyph";

interface NavItem {
  id: string;
  label: string;
  href: string;
  iconName: string;
  isCta: boolean;
  showCountFrom: "work" | "process" | null;
  openNewTab: boolean;
}

export function PublicHeader({
  monogram,
  fullName,
  availabilityLabel,
  availabilityEnabled,
  navItems,
  counts,
}: {
  monogram: string;
  fullName: string;
  availabilityLabel: string;
  availabilityEnabled: boolean;
  navItems: NavItem[];
  counts: { work: number; process: number };
}) {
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
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const regularLinks = navItems.filter((n) => !n.isCta);
  const ctaLink = navItems.find((n) => n.isCta);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled || menuOpen
          ? "bg-[color:var(--color-canvas)]/88 backdrop-blur-md border-b border-[color:var(--stroke-divider)] shadow-[var(--shadow-sm)]"
          : "bg-[color:var(--color-canvas)]/72 backdrop-blur-sm border-b border-transparent"
      }`}
    >
      <div className="page-container flex h-16 md:h-[72px] items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            aria-label={`${fullName} — back to home`}
            className="inline-flex h-11 items-center gap-0.5 font-[family-name:var(--font-display)] text-xl font-black tracking-[-0.05em] text-[color:var(--color-ink)] hover:opacity-80 transition-opacity whitespace-nowrap"
          >
            {monogram}
            <span
              className="inline-block h-2 w-2 rounded-full bg-[color:var(--color-accent)] translate-y-[4px]"
              aria-hidden="true"
            />
          </Link>

          {availabilityEnabled && availabilityLabel && (
            <a
              href="/#contact"
              className="surface-pill hidden lg:inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-medium text-[color:var(--color-ink)] whitespace-nowrap"
            >
              <span
                className="status-dot h-2 w-2 rounded-full bg-[color:var(--color-status-ok)] shrink-0"
                aria-hidden="true"
              />
              {availabilityLabel}
            </a>
          )}
        </div>

        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-8">
          {regularLinks.map((item) => {
            const href = item.href.startsWith("#") ? `/${item.href}` : item.href;
            const count =
              item.showCountFrom === "work"
                ? counts.work
                : item.showCountFrom === "process"
                ? counts.process
                : null;
            return (
              <Link
                key={item.id}
                href={href}
                target={item.openNewTab ? "_blank" : undefined}
                rel={item.openNewTab ? "noopener noreferrer" : undefined}
                className="group inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-[color:var(--color-ink)] hover:text-[color:var(--color-accent-text)] transition-colors whitespace-nowrap"
              >
                <span>{item.label}</span>
                {count !== null && (
                  <span className="text-[12px] font-medium text-[color:var(--color-muted)] group-hover:text-[color:var(--color-accent-text)] transition-colors -translate-y-1 tabular-nums">
                    [{count}]
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {ctaLink && (
            <Link
              href={ctaLink.href.startsWith("#") ? `/${ctaLink.href}` : ctaLink.href}
              target={ctaLink.openNewTab ? "_blank" : undefined}
              rel={ctaLink.openNewTab ? "noopener noreferrer" : undefined}
              className="on-dark btn-primary-dark group inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold whitespace-nowrap"
            >
              <span>{ctaLink.label}</span>
              <IconGlyph
                name={ctaLink.iconName || "message-square"}
                className="h-4 w-4 transition-transform duration-200 group-hover:scale-110"
              />
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((p) => !p)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="surface-pill inline-flex md:hidden h-11 w-11 items-center justify-center rounded-full text-[color:var(--color-ink)]"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[color:var(--stroke-divider)] bg-[color:var(--color-canvas)]"
        >
          <div className="page-container py-4 flex flex-col gap-1">
            {regularLinks.map((item) => {
              const href = item.href.startsWith("#") ? `/${item.href}` : item.href;
              const count =
                item.showCountFrom === "work"
                  ? counts.work
                  : item.showCountFrom === "process"
                  ? counts.process
                  : null;
              return (
                <Link
                  key={item.id}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[48px] items-center justify-between rounded-[12px] px-3 text-base font-semibold text-[color:var(--color-ink)] hover:bg-[color:var(--color-surface-subtle)] transition-colors"
                >
                  <span>{item.label}</span>
                  {count !== null && (
                    <span className="text-sm font-medium text-[color:var(--color-muted)] tabular-nums">
                      [{count}]
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
