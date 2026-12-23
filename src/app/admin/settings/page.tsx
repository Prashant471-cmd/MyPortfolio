"use client";

import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/components/admin/AdminClientLib";
import { ToastBanner } from "@/components/admin/ConfirmDialog";

interface SettingsRow {
  siteName: string;
  monogram: string;
  firstName: string;
  lastName: string;
  roleTitle: string;
  valueProp: string;
  location: string;
  email: string;
  availabilityLabel: string;
  availabilityEnabled: boolean;
  faviconUrl: string;
  defaultOgImageUrl: string;
  canonicalUrl: string;
  language: string;
  analyticsId: string;
  robotsTxt: string;
  copyrightText: string;
}

interface RedirectRow {
  fromPath: string;
  toPath: string;
  statusCode: 301 | 302;
  enabled: boolean;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingsRow | null>(null);
  const [redirects, setRedirects] = useState<RedirectRow[]>([]);
  const [toast, setToast] = useState<{ tone: "success" | "error"; msg: string } | null>(null);

  useEffect(() => {
    adminFetch<{ settings: SettingsRow }>("/api/admin/settings").then((r) => {
      if (r.ok && r.data.settings) setSettings(r.data.settings);
    });
    adminFetch<{ redirects: RedirectRow[] }>("/api/admin/redirects").then((r) => {
      if (r.ok) setRedirects(r.data.redirects ?? []);
    });
  }, []);

  const saveAll = async () => {
    if (!settings) return;
    const sRes = await adminFetch("/api/admin/settings", {
      method: "PUT",
      body: JSON.stringify(settings),
    });
    if (!sRes.ok) {
      setToast({ tone: "error", msg: sRes.data.error || "Settings save failed." });
      return;
    }
    const rRes = await adminFetch("/api/admin/redirects", {
      method: "PUT",
      body: JSON.stringify({ redirects }),
    });
    if (!rRes.ok) {
      setToast({ tone: "error", msg: rRes.data.error || "Redirects save failed." });
      return;
    }
    setToast({ tone: "success", msg: "SEO, site settings, and redirects published!" });
  };

  return (
    <AdminShell
      title="SEO & Site Settings"
      subtitle="Global metadata, availability pill, robots.txt, analytics, and redirects"
      actions={
        <button type="button" onClick={saveAll} disabled={!settings} className="nm-btn-primary h-10 px-5 inline-flex items-center gap-1.5 text-sm">
          <Save className="h-4 w-4" /> Save All
        </button>
      }
    >
      {toast && <ToastBanner tone={toast.tone} message={toast.msg} onDismiss={() => setToast(null)} />}

      {settings && (
          <div className="nm-card p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(
            [
              ["siteName", "Site Name / Default Title"],
              ["monogram", "Header Monogram"],
              ["firstName", "First Name (Wordmark)"],
              ["lastName", "Last Name (Wordmark)"],
              ["email", "Contact Email"],
              ["location", "Location"],
              ["availabilityLabel", "Availability Pill Text"],
              ["canonicalUrl", "Canonical URL"],
              ["faviconUrl", "Favicon URL"],
              ["defaultOgImageUrl", "Default OG Image URL"],
              ["language", "Language (e.g. en)"],
              ["analyticsId", "Analytics ID (optional)"],
              ["copyrightText", "Footer Copyright"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="space-y-1 text-xs font-semibold text-[color:var(--nm-muted)]">
              <span>{label}</span>
              <input
                value={String(settings[key] ?? "")}
                onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                className="nm-inset w-full h-10 px-3 text-sm"
              />
            </label>
          ))}

          <label className="inline-flex items-center gap-2 text-sm font-semibold text-[color:var(--nm-ink)] pt-4">
            <input
              type="checkbox"
              checked={settings.availabilityEnabled}
              onChange={(e) =>
                setSettings({ ...settings, availabilityEnabled: e.target.checked })
              }
            />
            Show availability badge
          </label>

          <label className="sm:col-span-2 space-y-1 text-xs font-semibold text-[color:var(--nm-muted)]">
            <span>robots.txt</span>
            <textarea
              rows={4}
              value={settings.robotsTxt}
              onChange={(e) => setSettings({ ...settings, robotsTxt: e.target.value })}
              className="nm-inset w-full p-3 font-mono text-xs"
            />
          </label>
        </div>
      )}

      <div className="nm-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
            URL Redirects
          </h2>
          <button
            type="button"
            onClick={() =>
              setRedirects([
                ...redirects,
                { fromPath: "/old-path", toPath: "/", statusCode: 301, enabled: true },
              ])
            }
            className="nm-btn h-9 px-3 text-xs inline-flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Add redirect
          </button>
        </div>

        {redirects.length === 0 ? (
          <p className="text-sm text-[color:var(--nm-muted)]">No redirects configured.</p>
        ) : (
          <div className="space-y-2.5">
            {redirects.map((r, idx) => (
              <div key={idx} className="nm-inset p-3 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                <input
                  value={r.fromPath}
                  aria-label="From path"
                  onChange={(e) => {
                    const next = [...redirects];
                    next[idx] = { ...r, fromPath: e.target.value };
                    setRedirects(next);
                  }}
                  className="sm:col-span-4 nm-card h-9 px-3 text-xs font-mono rounded-lg"
                />
                <input
                  value={r.toPath}
                  aria-label="To path"
                  onChange={(e) => {
                    const next = [...redirects];
                    next[idx] = { ...r, toPath: e.target.value };
                    setRedirects(next);
                  }}
                  className="sm:col-span-4 nm-card h-9 px-3 text-xs font-mono rounded-lg"
                />
                <select
                  value={r.statusCode}
                  onChange={(e) => {
                    const next = [...redirects];
                    next[idx] = { ...r, statusCode: Number(e.target.value) as 301 | 302 };
                    setRedirects(next);
                  }}
                  className="sm:col-span-2 nm-card h-9 px-2 text-xs rounded-lg"
                >
                  <option value={301}>301</option>
                  <option value={302}>302</option>
                </select>
                <button
                  type="button"
                  aria-label="Delete redirect"
                  onClick={() => setRedirects(redirects.filter((_, i) => i !== idx))}
          className="sm:col-span-2 nm-btn h-9 px-2 text-xs text-[color:var(--nm-error-ink)] inline-flex items-center justify-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
