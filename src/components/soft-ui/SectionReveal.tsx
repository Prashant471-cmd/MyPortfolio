"use client";

import { useEffect, useRef, useState } from "react";

export function SectionReveal({
  enabled = true,
  durationMs = 600,
  style = "fade-up",
  className = "",
  id,
  ariaLabelledBy,
  children,
}: {
  enabled?: boolean;
  durationMs?: number;
  style?: "fade-up" | "fade" | "none";
  className?: string;
  id?: string;
  ariaLabelledBy?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [mode, setMode] = useState<"static" | "io" | "css">("static");
  const [viewState, setViewState] = useState<"pending" | "true" | "left">("true");

  useEffect(() => {
    if (!enabled || style === "none") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const el = ref.current;
    if (!el) return;

    // Prefer native CSS scroll-driven view() timeline when supported
    const supportsCssScroll =
      typeof CSS !== "undefined" &&
      CSS.supports?.("animation-timeline", "view()") &&
      CSS.supports?.("animation-range", "entry 0% exit 100%");

    if (supportsCssScroll) {
      setMode("css");
      setViewState("true");
      return;
    }

    // Progressive enhancement fallback: only hide after IO is confirmed mounted
    const rect = el.getBoundingClientRect();
    const alreadyVisible = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
    if (alreadyVisible) {
      setMode("static");
      setViewState("true");
      return;
    }

    setMode("io");
    setViewState("pending");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setViewState("true");
          } else if (entry.boundingClientRect.bottom < 0) {
            setViewState("left");
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [enabled, style]);

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={ariaLabelledBy}
      data-reveal-mode={mode}
      data-reveal-style={style}
      data-in-view={viewState}
      style={{ ["--reveal-duration" as string]: `${durationMs}ms` }}
      className={`section-reveal ${className}`}
    >
      {children}
    </section>
  );
}
