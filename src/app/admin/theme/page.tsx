"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, History, Save, Sparkles } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/components/admin/AdminClientLib";
import { ToastBanner } from "@/components/admin/ConfirmDialog";
import { VersionHistoryDrawer } from "@/components/admin/VersionHistoryDrawer";
import { evaluateThemeContrast } from "@/lib/contrast";

const SAFE_FONTS = [
  "Archivo",
  "Plus Jakarta Sans",
  "Inter",
  "DM Sans",
  "Space Grotesk",
  "Manrope",
  "IBM Plex Sans",
  "Bricolage Grotesque",
];

interface ThemeRecord {
  colorsJson: Record<string, string>;
  fontsJson: { display: string; sans: string };
  typeScaleJson: Record<string, string>;
  spacingJson: Record<string, string>;
  radiiJson: Record<string, string>;
  shadowsJson: Record<string, string>;
  containerMax: string;
  customCssRaw: string;
  customCssSanitized: string;
}

export default function AdminThemePage() {
  const [theme, setTheme] = useState<ThemeRecord | null>(null);
  const [removedCss, setRemovedCss] = useState<string[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [toast, setToast] = useState<{ tone: "success" | "warning" | "error"; msg: string } | null>(null);

  const load = async () => {
    const res = await adminFetch<{ theme: ThemeRecord }>("/api/admin/theme");
    if (res.ok && res.data.theme) setTheme(res.data.theme);
    else if (!res.ok) setToast({ tone: "error", msg: res.data.error || "Owner access required." });
  };

  useEffect(() => {
    load();
  }, []);

  const contrast = useMemo(
    () => (theme ? evaluateThemeContrast(theme.colorsJson) : []),
    [theme]
  );
  const failing = contrast.filter((c) => !c.passAA);

  const save = async () => {
    if (!theme) return;
    const res = await adminFetch<{ theme: ThemeRecord; removedCss: string[] }>(
      "/api/admin/theme",
      {
        method: "PUT",
        body: JSON.stringify({
          colors: theme.colorsJson,
          fonts: theme.fontsJson,
          typeScale: theme.typeScaleJson,
          spacing: theme.spacingJson,
          radii: theme.radiiJson,
          shadows: theme.shadowsJson,
          containerMax: theme.containerMax,
          customCssRaw: theme.customCssRaw,
        }),
      }
    );
    if (!res.ok) {
      setToast({ tone: "error", msg: res.data.error || "Failed to update theme." });
      return;
    }
    setTheme(res.data.theme);
    setRemovedCss(res.data.removedCss ?? []);
    setToast({
      tone: failing.length > 0 ? "warning" : "success",
      msg:
        failing.length > 0
          ? `Theme saved — warning: ${failing.length} text contrast pair(s) below 4.5:1.`
          : "Theme tokens published!",
    });
  };

  return (
    <AdminShell
      title="Theme & Design Tokens"
      subtitle="Single source of truth with live WCAG 4.5:1 warnings and PostCSS-sanitized CSS"
      actions={
        <>
          <Link href="/styleguide" target="_blank" className="nm-btn h-10 px-4 inline-flex items-center gap-1.5 text-sm">
            <Sparkles className="h-4 w-4" /> Styleguide
          </Link>
          <button type="button" onClick={() => setHistoryOpen(true)} className="nm-btn h-10 px-4 inline-flex items-center gap-1.5 text-sm">
            <History className="h-4 w-4" /> History
          </button>
          <button type="button" onClick={save} disabled={!theme} className="nm-btn-primary h-10 px-5 inline-flex items-center gap-1.5 text-sm">
            <Save className="h-4 w-4" /> Publish Theme
          </button>
        </>
      }
    >
      {toast && <ToastBanner tone={toast.tone} message={toast.msg} onDismiss={() => setToast(null)} />}

      {theme && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-7 space-y-6">
            <div className="nm-card p-6 space-y-4">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
                Colour Tokens
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(theme.colorsJson).map(([token, hex]) => (
                  <div key={token} className="nm-inset p-3 flex items-center gap-3">
                    <input
                      type="color"
                      aria-label={`Color picker for ${token}`}
                      value={/^#[0-9a-f]{6}$/i.test(hex) ? hex : "#2c2926"}
                      onChange={(e) =>
                        setTheme({
                          ...theme,
                          colorsJson: { ...theme.colorsJson, [token]: e.target.value.toUpperCase() },
                        })
                      }
                      className="h-10 w-10 rounded-lg border-0 shadow-[var(--nm-elev-1)] cursor-pointer shrink-0 bg-transparent"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-mono font-bold text-[color:var(--nm-ink)] truncate">{token}</p>
                      <input
                        value={hex}
                        onChange={(e) =>
                          setTheme({
                            ...theme,
                            colorsJson: { ...theme.colorsJson, [token]: e.target.value },
                          })
                        }
                        className="w-full bg-transparent text-xs font-mono text-[color:var(--nm-muted)] border-0 focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="nm-card p-6 space-y-4">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
                Typography &amp; Layout
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="space-y-1 text-xs font-semibold text-[color:var(--nm-muted)]">
                  <span>Display Font</span>
                  <select
                    value={theme.fontsJson.display}
                    onChange={(e) =>
                      setTheme({ ...theme, fontsJson: { ...theme.fontsJson, display: e.target.value } })
                    }
                    className="nm-inset w-full h-10 px-3 text-sm"
                  >
                    {SAFE_FONTS.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-xs font-semibold text-[color:var(--nm-muted)]">
                  <span>Body / UI Font</span>
                  <select
                    value={theme.fontsJson.sans}
                    onChange={(e) =>
                      setTheme({ ...theme, fontsJson: { ...theme.fontsJson, sans: e.target.value } })
                    }
                    className="nm-inset w-full h-10 px-3 text-sm"
                  >
                    {SAFE_FONTS.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 text-xs font-semibold text-[color:var(--nm-muted)]">
                  <span>Container Max Width</span>
                  <input
                    value={theme.containerMax}
                    onChange={(e) => setTheme({ ...theme, containerMax: e.target.value })}
                    className="nm-inset w-full h-10 px-3 text-sm font-mono"
                  />
                </label>
              </div>
            </div>

            <div className="nm-card p-6 space-y-3">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
                Safe Scoped Custom CSS
              </h2>
              <p className="text-xs text-[color:var(--nm-muted)]">
                Parsed with PostCSS AST and automatically scoped to{" "}
                <code className="font-mono">[data-portfolio-root]</code>.{" "}
                <code>@import</code>, <code>url()</code>, <code>position</code>,{" "}
                <code>z-index</code>, <code>!important</code>, and JavaScript expressions are stripped.
                Never executes inside <code>/admin</code>.
              </p>
              <textarea
                rows={7}
                spellCheck={false}
                placeholder={".surface-frame { border-radius: 18px; }"}
                value={theme.customCssRaw}
                onChange={(e) => setTheme({ ...theme, customCssRaw: e.target.value })}
                className="nm-inset w-full p-4 font-mono text-xs"
              />
              {removedCss.length > 0 && (
                <div className="nm-alert-warning rounded-2xl p-3 text-xs font-semibold">
                  Sanitizer stripped: {removedCss.join(", ")}
                </div>
              )}
            </div>
          </div>

          <div className="xl:col-span-5 nm-card p-6 space-y-4 self-start xl:sticky xl:top-6">
            <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
              Live WCAG 2.2 AA Contrast Audit
            </h2>
            {failing.length > 0 && (
              <div className="nm-alert-warning rounded-2xl p-3 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{failing.length} pair(s) fall below 4.5:1 normal text contrast.</span>
              </div>
            )}
            <ul className="space-y-2.5 list-none p-0 m-0">
              {contrast.map((c) => (
                <li
                  key={c.id}
                  className="nm-inset rounded-xl p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="h-8 w-8 rounded-lg shadow-[var(--nm-elev-1)] shrink-0 flex items-center justify-center text-xs font-black"
                      style={{ backgroundColor: c.background, color: c.foreground }}
                    >
                      Aa
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[color:var(--nm-ink)] truncate">{c.label}</p>
                      <p className="text-[11px] font-mono text-[color:var(--nm-muted)]">
                        {c.foreground} / {c.background}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold tabular-nums ${
                      c.passAA
                        ? "nm-alert-success"
                        : c.passLarge
                        ? "nm-alert-warning"
                        : "nm-alert-error"
                    }`}
                  >
                    {c.passAA ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5" />
                    )}
                    {c.ratio}:1
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <VersionHistoryDrawer
        open={historyOpen}
        entityType="theme"
        entityId="1"
        onClose={() => setHistoryOpen(false)}
        onRestored={() => {
          setToast({ tone: "success", msg: "Theme restored!" });
          load();
        }}
      />
    </AdminShell>
  );
}
