"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Briefcase, FileText, Image as ImageIcon, Inbox, Palette, Plus } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { adminFetch } from "@/components/admin/AdminClientLib";

interface DashboardData {
  stats: {
    pages: { total: number; published: number; draft: number };
    caseStudies: { total: number; published: number; draft: number; scheduled: number };
    media: number;
    unreadMessages: number;
  };
  recentAudit: Array<{ id: string; actorEmail: string; action: string; summary: string; createdAt: string }>;
  recentPages: Array<{ id: string; slug: string; title: string; status: string; updatedAt: string }>;
  recentCaseStudies: Array<{ id: string; slug: string; title: string; status: string; updatedAt: string }>;
  user: { name: string; role: string };
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    adminFetch<DashboardData>("/api/admin/dashboard").then((res) => {
      if (res.ok) setData(res.data);
    });
  }, []);

  return (
    <AdminShell
      title="Dashboard"
      subtitle={data ? `Welcome back, ${data.user.name}` : "Overview of your portfolio"}
      actions={
        <>
          <Link href="/admin/case-studies" className="nm-btn-primary h-10 px-5 inline-flex items-center gap-1.5 text-sm">
            <Plus className="h-4 w-4" />
            New case study
          </Link>
          <Link href="/admin/pages" className="nm-btn h-10 px-5 inline-flex items-center gap-1.5 text-sm">
            Edit pages
          </Link>
        </>
      }
    >
      {/* Sculpted KPI metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[
          { label: "Pages", value: data?.stats.pages.total ?? "—", meta: `${data?.stats.pages.published ?? 0} published`, icon: FileText, href: "/admin/pages" },
          { label: "Case Studies", value: data?.stats.caseStudies.total ?? "—", meta: `${data?.stats.caseStudies.published ?? 0} live · ${data?.stats.caseStudies.draft ?? 0} drafts`, icon: Briefcase, href: "/admin/case-studies" },
          { label: "Media Assets", value: data?.stats.media ?? "—", meta: "Optimized WebP/AVIF", icon: ImageIcon, href: "/admin/media" },
          { label: "Unread Messages", value: data?.stats.unreadMessages ?? "—", meta: "Contact inbox", icon: Inbox, href: "/admin/inbox" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="nm-card p-5 md:p-6 space-y-3 hover:-translate-y-0.5 transition-transform">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--nm-muted)]">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 text-[color:var(--nm-accent-text)]" aria-hidden="true" />
              </div>
              <p className="font-[family-name:var(--font-display)] text-3xl font-black tabular-nums text-[color:var(--nm-ink)]">
                {card.value}
              </p>
              <p className="text-xs font-medium text-[color:var(--nm-muted)]">{card.meta}</p>
            </Link>
          );
        })}
      </div>

      {/* Quick actions + Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 nm-card p-6 space-y-4">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
            Quick actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link href="/admin/pages" className="nm-btn h-11 px-4 inline-flex items-center justify-center gap-2 text-sm">
              <FileText className="h-4 w-4 text-[color:var(--nm-accent-text)]" />
              Page Builder
            </Link>
            <Link href="/admin/case-studies" className="nm-btn h-11 px-4 inline-flex items-center justify-center gap-2 text-sm">
              <Briefcase className="h-4 w-4 text-[color:var(--nm-accent-text)]" />
              Case Studies
            </Link>
            <Link href="/admin/media" className="nm-btn h-11 px-4 inline-flex items-center justify-center gap-2 text-sm">
              <ImageIcon className="h-4 w-4 text-[color:var(--nm-accent-text)]" />
              Upload Media
            </Link>
            {data?.user.role === "owner" && (
              <Link href="/admin/theme" className="nm-btn h-11 px-4 inline-flex items-center justify-center gap-2 text-sm">
                <Palette className="h-4 w-4 text-[color:var(--nm-accent-text)]" />
                Theme Tokens
              </Link>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 nm-card p-6 space-y-4">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
            Recent changes
          </h2>
          {data?.recentAudit && data.recentAudit.length > 0 ? (
            <ul className="space-y-2.5 list-none p-0 m-0">
              {data.recentAudit.map((ev) => (
                <li key={ev.id} className="nm-inset rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-medium text-[color:var(--nm-ink)]">{ev.summary}</span>
                  <span className="text-xs text-[color:var(--nm-muted)] tabular-nums">
                    {new Date(ev.createdAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-[color:var(--nm-muted)]">
              No recent audit events visible for your role.
            </p>
          )}
        </div>
      </div>

      {/* Content lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="nm-card p-6 space-y-4">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">Pages</h2>
          <ul className="space-y-2.5 list-none p-0 m-0">
            {(data?.recentPages ?? []).map((p) => (
              <li key={p.id} className="nm-inset rounded-xl px-4 py-3 flex items-center justify-between gap-2 text-sm">
                <Link href="/admin/pages" className="font-semibold text-[color:var(--nm-ink)] hover:text-[color:var(--nm-accent-text)]">
                  {p.title} <span className="text-xs font-normal text-[color:var(--nm-muted)]">{p.slug}</span>
                </Link>
                <span className="nm-chip px-2.5 py-0.5 text-xs font-bold capitalize">
                  {p.status}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="nm-card p-6 space-y-4">
          <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">Case studies</h2>
          <ul className="space-y-2.5 list-none p-0 m-0">
            {(data?.recentCaseStudies ?? []).map((c) => (
              <li key={c.id} className="nm-inset rounded-xl px-4 py-3 flex items-center justify-between gap-2 text-sm">
                <Link href="/admin/case-studies" className="font-semibold text-[color:var(--nm-ink)] hover:text-[color:var(--nm-accent-text)]">
                  {c.title}
                </Link>
                <span className="nm-chip px-2.5 py-0.5 text-xs font-bold capitalize">
                  {c.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </AdminShell>
  );
}
