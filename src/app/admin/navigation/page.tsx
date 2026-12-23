"use client";

import { useEffect, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/components/admin/AdminClientLib";
import { ToastBanner } from "@/components/admin/ConfirmDialog";

interface NavRow {
  location: "header" | "footer";
  label: string;
  href: string;
  iconName: string;
  isCta: boolean;
  showCountFrom: "work" | "process" | null;
  openNewTab: boolean;
  sortOrder: number;
  visible: boolean;
}

interface SocialRow {
  label: string;
  href: string;
  iconName: string;
  placement: "hero" | "footer" | "both";
  sortOrder: number;
  visible: boolean;
}

export default function AdminNavigationPage() {
  const [navItems, setNavItems] = useState<NavRow[]>([]);
  const [socials, setSocials] = useState<SocialRow[]>([]);
  const [toast, setToast] = useState<{ tone: "success" | "error"; msg: string } | null>(null);

  useEffect(() => {
    adminFetch<{ navigationItems: NavRow[]; socialLinks: SocialRow[] }>(
      "/api/admin/navigation"
    ).then((res) => {
      if (res.ok) {
        setNavItems(res.data.navigationItems ?? []);
        setSocials(res.data.socialLinks ?? []);
      }
    });
  }, []);

  const save = async () => {
    const res = await adminFetch("/api/admin/navigation", {
      method: "PUT",
      body: JSON.stringify({ navigationItems: navItems, socialLinks: socials }),
    });
    setToast(
      res.ok
        ? { tone: "success", msg: "Navigation & social links published." }
        : { tone: "error", msg: res.data.error || "Save failed." }
    );
  };

  return (
    <AdminShell
      title="Navigation & Socials"
      subtitle="Manage header menu items, footer links, and social pills"
      actions={
        <button type="button" onClick={save} className="nm-btn-primary h-10 px-5 inline-flex items-center gap-1.5 text-sm">
          <Save className="h-4 w-4" /> Save &amp; Publish
        </button>
      }
    >
      {toast && <ToastBanner tone={toast.tone} message={toast.msg} onDismiss={() => setToast(null)} />}

      <div className="nm-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">Menu Items</h2>
          <button
            type="button"
            onClick={() =>
              setNavItems([
                ...navItems,
                {
                  location: "header",
                  label: "Link",
                  href: "/",
                  iconName: "",
                  isCta: false,
                  showCountFrom: null,
                  openNewTab: false,
                  sortOrder: navItems.length,
                  visible: true,
                },
              ])
            }
            className="nm-btn h-9 px-3 text-xs inline-flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Add item
          </button>
        </div>

        <div className="space-y-3">
          {navItems.map((item, idx) => (
            <div key={idx} className="nm-inset p-3 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
              <input
                value={item.label}
                aria-label="Menu label"
                onChange={(e) => {
                  const next = [...navItems];
                  next[idx] = { ...item, label: e.target.value };
                  setNavItems(next);
                }}
                className="md:col-span-3 nm-card h-9 px-3 text-sm rounded-lg"
              />
              <input
                value={item.href}
                aria-label="Menu href"
                onChange={(e) => {
                  const next = [...navItems];
                  next[idx] = { ...item, href: e.target.value };
                  setNavItems(next);
                }}
                className="md:col-span-3 nm-card h-9 px-3 text-sm rounded-lg"
              />
              <select
                value={item.location}
                onChange={(e) => {
                  const next = [...navItems];
                  next[idx] = { ...item, location: e.target.value as "header" | "footer" };
                  setNavItems(next);
                }}
                className="md:col-span-2 nm-card h-9 px-2 text-xs rounded-lg"
              >
                <option value="header">Header</option>
                <option value="footer">Footer</option>
              </select>
              <label className="md:col-span-2 inline-flex items-center gap-1.5 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={item.isCta}
                  onChange={(e) => {
                    const next = [...navItems];
                    next[idx] = { ...item, isCta: e.target.checked };
                    setNavItems(next);
                  }}
                />
                Primary CTA
              </label>
              <button
                type="button"
                aria-label="Remove menu item"
                onClick={() => setNavItems(navItems.filter((_, i) => i !== idx))}
                className="md:col-span-2 nm-btn h-9 px-2 text-xs text-[color:var(--nm-error-ink)] inline-flex items-center justify-center gap-1"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="nm-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">Social Links</h2>
          <button
            type="button"
            onClick={() =>
              setSocials([
                ...socials,
                { label: "Dribbble", href: "https://dribbble.com", iconName: "globe", placement: "both", sortOrder: socials.length, visible: true },
              ])
            }
            className="nm-btn h-9 px-3 text-xs inline-flex items-center gap-1"
          >
            <Plus className="h-3.5 w-3.5" /> Add social
          </button>
        </div>

        <div className="space-y-3">
          {socials.map((s, idx) => (
            <div key={idx} className="nm-inset p-3 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center">
              <input
                value={s.label}
                aria-label="Social label"
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...s, label: e.target.value };
                  setSocials(next);
                }}
                className="md:col-span-2 nm-card h-9 px-3 text-sm rounded-lg"
              />
              <input
                value={s.href}
                aria-label="Social URL"
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...s, href: e.target.value };
                  setSocials(next);
                }}
                className="md:col-span-4 nm-card h-9 px-3 text-sm rounded-lg"
              />
              <select
                value={s.iconName}
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...s, iconName: e.target.value };
                  setSocials(next);
                }}
                className="md:col-span-2 nm-card h-9 px-2 text-xs rounded-lg"
              >
                <option value="linkedin">LinkedIn</option>
                <option value="github">GitHub</option>
                <option value="mail">Email</option>
                <option value="globe">Globe</option>
              </select>
              <select
                value={s.placement}
                onChange={(e) => {
                  const next = [...socials];
                  next[idx] = { ...s, placement: e.target.value as SocialRow["placement"] };
                  setSocials(next);
                }}
                className="md:col-span-2 nm-card h-9 px-2 text-xs rounded-lg"
              >
                <option value="both">Hero + Footer</option>
                <option value="hero">Hero only</option>
                <option value="footer">Footer only</option>
              </select>
              <button
                type="button"
                aria-label="Remove social"
                onClick={() => setSocials(socials.filter((_, i) => i !== idx))}
                className="md:col-span-2 nm-btn h-9 px-2 text-xs text-[color:var(--nm-error-ink)] inline-flex items-center justify-center gap-1"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
