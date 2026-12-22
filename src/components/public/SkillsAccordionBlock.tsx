"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

interface SkillAccordionItem {
  id: string;
  title: string;
  summary: string;
  details: string[];
  tools: string;
  previewKind: "phones" | "web" | "desktop";
  previewPrimaryUrl: string;
  previewSecondaryUrl: string;
  previewAlt: string;
}

function Preview({ item }: { item: SkillAccordionItem }) {
  if (!item.previewPrimaryUrl) return null;
  if (item.previewKind === "desktop") {
    return (
      <div className="relative mx-auto md:mx-0 w-full max-w-[300px] md:max-w-[320px] rounded-[10px] overflow-hidden border border-white/15 bg-white shadow-[var(--shadow-float)] md:rotate-2">
        <img src={item.previewPrimaryUrl} alt={item.previewAlt} className="w-full h-auto block" />
      </div>
    );
  }
  if (item.previewKind === "web") {
    return (
      <div className="relative mx-auto md:mx-0 flex items-center justify-center gap-3 w-full max-w-[290px] md:max-w-[310px] md:rotate-2">
        <img
          src={item.previewPrimaryUrl}
          alt={`${item.previewAlt} — 1`}
          className="w-[48%] h-auto rounded-[8px] border border-white/15 shadow-[var(--shadow-float)] -rotate-2"
        />
        {item.previewSecondaryUrl && (
          <img
            src={item.previewSecondaryUrl}
            alt={`${item.previewAlt} — 2`}
            className="w-[48%] h-auto rounded-[8px] border border-white/15 shadow-[var(--shadow-float)] translate-y-2 rotate-2"
          />
        )}
      </div>
    );
  }
  return (
    <div className="relative mx-auto md:mx-0 flex items-center justify-center gap-3 w-full max-w-[270px] md:max-w-[300px] md:rotate-2">
      <img
        src={item.previewPrimaryUrl}
        alt={`${item.previewAlt} — 1`}
        className="w-[44%] max-h-[210px] h-auto object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)] -rotate-3"
      />
      {item.previewSecondaryUrl && (
        <img
          src={item.previewSecondaryUrl}
          alt={`${item.previewAlt} — 2`}
          className="w-[44%] max-h-[210px] h-auto object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)] translate-y-2 rotate-3"
        />
      )}
    </div>
  );
}

export function SkillsAccordionBlock({
  heading,
  subtitle,
  items,
}: {
  heading: string;
  subtitle: string;
  items: SkillAccordionItem[];
}) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="py-16 md:py-24 lg:py-28 border-b border-[color:var(--stroke-divider)] bg-[color:var(--color-surface-subtle)]/55"
    >
      <div className="page-container">
        <div className="space-y-2 mb-10 md:mb-14">
          <h2
            id="process-heading"
            className="font-[family-name:var(--font-display)] text-[clamp(2rem,3.6vw,3rem)] font-extrabold leading-[1.06] tracking-[-0.03em]"
          >
            {heading}
          </h2>
          {subtitle && (
            <p className="text-base text-[color:var(--color-muted)] max-w-[46ch]">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex flex-col divide-y divide-[color:var(--stroke-divider)] border-t border-b border-[color:var(--stroke-divider)]">
          {items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={
                  isOpen
                    ? "on-dark dark-slab my-3 rounded-[16px] overflow-visible"
                    : "transition-colors hover:bg-[color:var(--color-surface)]/55 rounded-[12px]"
                }
              >
                <button
                  id={`trigger-${item.id}`}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`panel-${item.id}`}
                  onClick={() => setOpenId((cur) => (cur === item.id ? null : item.id))}
                  className={`group w-full text-left flex items-center justify-between gap-4 transition-colors focus-visible:outline-offset-[-3px] ${
                    isOpen
                      ? "px-6 pt-6 pb-2 md:px-10 md:pt-8 md:pb-3 rounded-t-[16px]"
                      : "min-h-[76px] md:min-h-[96px] py-5 md:py-7 px-1 hover:text-[color:var(--color-accent-text)]"
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {isOpen && (
                      <span
                        className="h-2.5 w-2.5 rounded-full bg-[color:var(--color-accent)] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span
                      className={`font-[family-name:var(--font-display)] font-bold uppercase tracking-[-0.02em] leading-tight text-[clamp(1.25rem,2.6vw,2rem)] ${
                        isOpen
                          ? "text-[color:var(--color-canvas)]"
                          : "text-[color:var(--color-ink)] group-hover:text-[color:var(--color-accent-text)]"
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>
                  <span
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-all duration-200 ${
                      isOpen
                        ? "text-[color:var(--color-canvas)] hover:bg-white/10"
                        : "text-[color:var(--color-ink)] group-hover:text-[color:var(--color-accent-text)] group-hover:rotate-90"
                    }`}
                    aria-hidden="true"
                  >
                    {isOpen ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
                  </span>
                </button>

                <div
                  id={`panel-${item.id}`}
                  role="region"
                  aria-labelledby={`trigger-${item.id}`}
                  data-open={isOpen}
                  className="accordion-panel"
                >
                  <div className="accordion-inner">
                    <div className="px-6 pb-7 pt-1 md:px-10 md:pb-9 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                      <div className="md:col-span-7 space-y-5">
                        <p className="text-base leading-[1.6] text-[color:var(--color-muted-on-dark)] max-w-[52ch]">
                          {item.summary}
                        </p>
                        <ul className="space-y-2 text-sm text-[color:var(--color-canvas)]/92 list-none p-0 m-0">
                          {item.details.map((d) => (
                            <li key={d} className="flex items-start gap-2.5">
                              <span
                                className="mt-2 h-1.5 w-1.5 rounded-full bg-[color:var(--color-accent)] shrink-0"
                                aria-hidden="true"
                              />
                              <span>{d}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="pt-1 text-sm font-medium text-[color:var(--color-muted-on-dark)]">
                          Tools:{" "}
                          <span className="text-[color:var(--color-canvas)]">{item.tools}</span>
                        </p>
                      </div>
                      <div className="md:col-span-5 flex md:justify-end">
                        <Preview item={item} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
