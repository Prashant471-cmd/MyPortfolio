"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export interface CarouselSlide {
  url: string;
  alt: string;
  caption?: string;
}

export function PillCarousel({
  slides,
  label = "Screenshot gallery",
  isMobileFrames = false,
  autoplay: autoplayProp = true,
  intervalMs = 2000,
  transition = "fade",
}: {
  slides: CarouselSlide[];
  label?: string;
  isMobileFrames?: boolean;
  autoplay?: boolean;
  intervalMs?: number;
  transition?: "fade" | "slide";
}) {
  const total = slides.length;
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [touchPaused, setTouchPaused] = useState(false);
  const [hiddenPaused, setHiddenPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [timerKey, setTimerKey] = useState(0);
  const dragStartX = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  useEffect(() => {
    const onVis = () => setHiddenPaused(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const canAutoplay = autoplayProp && total > 1 && !reducedMotion;
  const isPaused =
    !canAutoplay || userPaused || hoverPaused || focusPaused || touchPaused || hiddenPaused;

  const goTo = useCallback(
    (next: number) => {
      const clamped = ((next % total) + total) % total;
      setIndex(clamped);
      setTimerKey((k) => k + 1);
    },
    [total]
  );

  useEffect(() => {
    if (isPaused) return;
    const id = window.setTimeout(() => {
      goTo(index + 1);
    }, intervalMs);
    return () => window.clearTimeout(id);
  }, [isPaused, index, intervalMs, goTo]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(index + 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(total - 1);
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    dragStartX.current = e.clientX;
    setTouchPaused(true);
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current !== null) {
      const dx = e.clientX - dragStartX.current;
      if (Math.abs(dx) >= 40) {
        goTo(dx < 0 ? index + 1 : index - 1);
      }
    }
    dragStartX.current = null;
    setTouchPaused(false);
  };

  const active = slides[index];
  if (!active) return null;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocus={() => setFocusPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) {
          setFocusPaused(false);
        }
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        dragStartX.current = null;
        setTouchPaused(false);
      }}
      className="surface-frame relative rounded-[22px] p-4 sm:p-6 md:p-8 select-none overflow-hidden"
    >
      {/* Fixed aspect viewport eliminates layout shift (CLS = 0) */}
      <div
        className={`relative w-full overflow-hidden rounded-[14px] ${
          isMobileFrames ? "aspect-[4/3] sm:aspect-[16/10] max-h-[460px]" : "aspect-[16/9]"
        }`}
      >
        {transition === "slide" ? (
          <div
            className="flex h-full transition-transform duration-500 ease-[var(--ease-out)]"
            style={{
              width: `${total * 100}%`,
              transform: `translateX(-${(index * 100) / total}%)`,
            }}
          >
            {slides.map((slide, i) => (
              <div
                key={`${slide.url}-${i}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${total}`}
                aria-hidden={i !== index}
                className="h-full flex items-center justify-center shrink-0"
                style={{ width: `${100 / total}%` }}
              >
                <img
                  src={slide.url}
                  alt={slide.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                  className={
                    isMobileFrames
                      ? "max-h-full w-auto rounded-[12px] shadow-[var(--nm-elev-2)] object-contain"
                      : "w-full h-full object-contain rounded-[12px]"
                  }
                />
              </div>
            ))}
          </div>
        ) : (
          slides.map((slide, i) => {
            const isActive = i === index;
            return (
              <div
                key={`${slide.url}-${i}`}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${total}`}
                aria-hidden={!isActive}
                className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ease-[var(--ease-out)] ${
                  isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                }`}
              >
                <img
                  src={slide.url}
                  alt={slide.alt}
                  loading={i === 0 ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                  className={
                    isMobileFrames
                      ? "max-h-full w-auto rounded-[12px] shadow-[var(--nm-elev-2)] object-contain"
                      : "w-full h-full object-contain rounded-[12px]"
                  }
                />
              </div>
            );
          })
        )}

        {/* Reference 2 — Translucent blurred pill-dot indicator with expanding timer pill */}
        {total > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            <div className="nm-carousel-pill">
              {total <= 10 ? (
                slides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={i === index ? "true" : undefined}
                    onClick={() => goTo(i)}
                    className="nm-carousel-dot"
                  >
                    <span className="nm-carousel-dot-track">
                      <span
                        key={i === index ? `${timerKey}-${isPaused}` : "idle"}
                        data-playing={i === index && !isPaused}
                        className="nm-carousel-dot-fill"
                        style={
                          i === index && !isPaused
                            ? { animationDuration: `${intervalMs}ms` }
                            : undefined
                        }
                      />
                    </span>
                  </button>
                ))
              ) : (
                <span className="px-2 text-xs font-bold text-[color:var(--nm-pill-glass-ink)] tabular-nums">
                  {index + 1} / {total}
                </span>
              )}

              {canAutoplay && (
                <button
                  type="button"
                  aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
                  onClick={() => {
                    setUserPaused((p) => !p);
                    setTimerKey((k) => k + 1);
                  }}
                  className="ml-1 min-w-[24px] min-h-[24px] rounded-full inline-flex items-center justify-center text-[color:var(--nm-pill-glass-ink)] hover:bg-white/15 cursor-pointer border-0 bg-transparent"
                >
                  {userPaused ? (
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Caption & polite live region (only announced while paused) */}
      <div
        className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm"
        aria-live={isPaused ? "polite" : "off"}
      >
        <p className="font-medium text-[color:var(--nm-ink)]">
          <span className="text-[color:var(--nm-muted)] tabular-nums mr-2">
            {index + 1} of {total}
          </span>
          {active.caption || active.alt}
        </p>
        {total > 1 && reducedMotion && (
          <span className="text-xs text-[color:var(--nm-muted)]">
            Autoplay off (reduced motion)
          </span>
        )}
      </div>
    </div>
  );
}
