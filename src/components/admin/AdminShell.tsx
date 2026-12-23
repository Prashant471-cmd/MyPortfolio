"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  Compass,
  ExternalLink,
  FileText,
  History,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  Settings,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { adminFetch, setCsrfToken } from "./AdminClientLib";
import { ThemeToggle } from "@/components/soft-ui/ThemeToggle";

interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "owner" | "editor";
  twoFactorEnabled: boolean;
  mustEnroll2fa: boolean;
  twoFactorVerified: boolean;
}

const navLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, ownerOnly: false },
  { href: "/admin/pages", label: "Pages", icon: FileText, ownerOnly: false },
  { href: "/admin/case-studies", label: "Case Studies", icon: Briefcase, ownerOnly: false },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon, ownerOnly: false },
  { href: "/admin/navigation", label: "Navigation", icon: Compass, ownerOnly: false },
  { href: "/admin/theme", label: "Theme & CSS", icon: Palette, ownerOnly: true },
  { href: "/admin/settings", label: "SEO & Settings", icon: Settings, ownerOnly: true },
  { href: "/admin/inbox", label: "Inbox", icon: Inbox, ownerOnly: true },
  { href: "/admin/audit", label: "Audit & Backups", icon: History, ownerOnly: true },
  { href: "/admin/security", label: "Security & 2FA", icon: ShieldCheck, ownerOnly: false },
];

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const res = await adminFetch<{ user: AdminUser; csrfToken: string }>("/api/auth/me");
      if (!active) return;
      if (!res.ok) {
        router.replace("/admin/login");
        return;
      }
      if (res.data.csrfToken) setCsrfToken(res.data.csrfToken);
      const u = res.data.user;
      if (!u.twoFactorEnabled || u.mustEnroll2fa) {
        router.replace("/admin/setup-2fa");
        return;
      }
      if (!u.twoFactorVerified) {
        router.replace("/admin/login");
        return;
      }
      setUser(u);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [router]);

  const handleLogout = async () => {
    await adminFetch("/api/auth/logout", { method: "POST" });
    router.replace("/admin/login");
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="nm-card px-8 py-6 text-sm font-semibold text-[color:var(--nm-muted)]">
          Verifying secure session...
        </div>
      </div>
    );
  }

  const visibleNav = navLinks.filter((l) => !l.ownerOnly || user.role === "owner");

  const SidebarBody = (
    <div className="flex flex-col h-full gap-6 p-5">
      <div className="flex items-center justify-between">
        <Link href="/admin" className="inline-flex items-center gap-1.5 font-[family-name:var(--font-display)] text-xl font-black tracking-[-0.04em] text-[color:var(--nm-ink)]">
          <span>PD</span>
          <span className="h-2.5 w-2.5 rounded-full bg-[color:var(--nm-primary)]" aria-hidden="true" />
          <span className="ml-1 text-xs font-semibold text-[color:var(--nm-muted)] font-[family-name:var(--font-sans)]">
            Studio
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden nm-btn h-9 w-9 inline-flex items-center justify-center"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav aria-label="Admin sidebar" className="flex flex-col gap-1.5 flex-1">
        {visibleNav.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 h-11 px-4 rounded-full text-sm font-semibold transition-all ${
                active ? "nm-tab" : "nm-btn-ghost"
              }`}
              data-active={active}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="nm-card-pressed p-4 space-y-3">
        <div className="space-y-0.5 min-w-0">
          <p className="text-sm font-bold text-[color:var(--nm-ink)] truncate">{user.name}</p>
          <p className="text-xs text-[color:var(--nm-muted)] truncate">{user.email}</p>
          <span className="inline-block mt-1 nm-chip px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[color:var(--nm-accent-text)]">
            {user.role}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="nm-btn flex-1 h-9 px-3 inline-flex items-center justify-center gap-1.5 text-xs"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            Live site
          </Link>
          <Link
            href="/styleguide"
            target="_blank"
            title="Design system styleguide"
            aria-label="Open design system styleguide"
            className="nm-btn h-9 w-9 inline-flex items-center justify-center"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            className="nm-btn h-9 w-9 inline-flex items-center justify-center"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 p-4 sticky top-0 h-screen">
        <div className="nm-card h-full overflow-y-auto">{SidebarBody}</div>
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full p-3 z-10">
            <div className="nm-card-elevated h-full overflow-y-auto">{SidebarBody}</div>
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 min-w-0 p-4 md:p-6 lg:p-8 flex flex-col gap-6">
        <header className="nm-card px-5 py-4 md:px-7 md:py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden nm-btn h-10 w-10 inline-flex items-center justify-center shrink-0"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[-0.025em] text-[color:var(--nm-ink)] truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-[color:var(--nm-muted)] truncate">{subtitle}</p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            {actions}
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1 min-w-0 space-y-6">{children}</main>
      </div>
    </div>
  );
}
