"use client";

import { useEffect, useState } from "react";
import { Monitor, RefreshCw, Smartphone, Tablet } from "lucide-react";
import { adminFetch } from "./AdminClientLib";

export function SplitPreviewPane({
  entityType,
  slug,
  refreshKey,
}: {
  entityType: "page" | "case_study";
  slug: string;
  refreshKey: number;
}) {
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let active = true;
    adminFetch<{ previewUrl: string }>("/api/preview", {
      method: "POST",
      body: JSON.stringify({ entityType, slug }),
    }).then((res) => {
      if (active && res.ok && res.data.previewUrl) {
        setPreviewUrl(`${res.data.previewUrl}&r=${refreshKey}-${nonce}`);
      }
    });
    return () => {
      active = false;
    };
  }, [entityType, slug, refreshKey, nonce]);

  const widthClass =
    viewport === "mobile"
      ? "w-[360px]"
      : viewport === "tablet"
      ? "w-[768px]"
      : "w-full";

  return (
    <div className="nm-card p-4 flex flex-col gap-3 min-h-[600px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--nm-muted)]">
          Live Draft Preview
        </span>

        <div className="nm-tab-track" role="tablist" aria-label="Preview viewport">
          {(
            [
              ["desktop", "Desktop", Monitor],
              ["tablet", "Tablet", Tablet],
              ["mobile", "Mobile", Smartphone],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={viewport === id}
              data-active={viewport === id}
              onClick={() => setViewport(id)}
              className="nm-tab inline-flex items-center gap-1.5 h-8 px-3 rounded-full text-xs font-semibold transition-all"
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setNonce((n) => n + 1)}
          aria-label="Reload preview"
          className="nm-btn h-8 w-8 inline-flex items-center justify-center"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="nm-inset flex-1 p-3 overflow-auto flex justify-center min-h-[520px]">
        {previewUrl ? (
          <iframe
            key={previewUrl}
            src={previewUrl}
            title="Live draft preview"
            className={`${widthClass} max-w-full min-h-[560px] h-full rounded-[14px] bg-[color:var(--nm-surface)] border-0 shadow-[var(--nm-elev-3)] transition-all duration-200`}
          />
        ) : (
          <div className="flex items-center justify-center text-sm text-[color:var(--nm-muted)]">
            Loading preview...
          </div>
        )}
      </div>
    </div>
  );
}
