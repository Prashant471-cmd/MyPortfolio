"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  Briefcase,
  Check,
  FileText,
  Filter,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Palette,
  Search,
  Send,
  Settings,
  Sparkles,
} from "lucide-react";
import {
  PillCarousel,
  SectionReveal,
  SoftAlert,
  SoftAvatar,
  SoftBadge,
  SoftButton,
  SoftCard,
  SoftCheckbox,
  SoftChip,
  SoftDropdown,
  SoftEmptyState,
  SoftInput,
  SoftModal,
  SoftPagination,
  SoftProgress,
  SoftRadio,
  SoftSelect,
  SoftSkeleton,
  SoftSlider,
  SoftSwitch,
  SoftTabs,
  SoftTextarea,
  SoftToast,
  SoftTooltip,
  ThemeToggle,
} from "./index";

const COLOR_TOKENS = [
  { name: "Primary", token: "--nm-primary", lightHex: "#F97316", darkHex: "#F97316", contrast: "6.00:1 (#1D1C1A ink)", swatchClass: "bg-[color:var(--nm-primary)]" },
  { name: "Surface", token: "--nm-surface", lightHex: "#E7E4DD", darkHex: "#1E1D1B", contrast: "Base canvas", swatchClass: "bg-[color:var(--nm-surface)]" },
  { name: "Raised", token: "--nm-surface-raised", lightHex: "#EFEAE2", darkHex: "#252320", contrast: "Card top bevel", swatchClass: "bg-[color:var(--nm-surface-raised)]" },
  { name: "Sunk Well", token: "--nm-surface-sunk", lightHex: "#DBD6CC", darkHex: "#141311", contrast: "Inset track", swatchClass: "bg-[color:var(--nm-surface-sunk)] shadow-[var(--nm-inset-2)]" },
  { name: "Primary Ink", token: "--nm-ink", lightHex: "#2C2926", darkHex: "#F2EEE6", contrast: "11.4:1 / 13.7:1", swatchClass: "bg-[color:var(--nm-ink)]" },
  { name: "Muted Ink", token: "--nm-muted", lightHex: "#56514B", darkHex: "#BBB4A8", contrast: "6.1:1 / 7.7:1", swatchClass: "bg-[color:var(--nm-muted)]" },
  { name: "Accent Text", token: "--nm-accent-text", lightHex: "#A8320A", darkHex: "#FB923C", contrast: "5.3:1 / 7.4:1", swatchClass: "bg-[color:var(--nm-accent-text)]" },
  { name: "Disabled", token: "--nm-disabled-bg", lightHex: "#C6C1B7", darkHex: "#2A2825", contrast: "5.2:1 ink on light", swatchClass: "bg-[color:var(--nm-disabled-bg)]" },
];

const CAROUSEL_SAMPLE = [
  { url: "/media/attendance-1.webp", alt: "Attendance system dashboard overview", caption: "Attendance dashboard — daily overview" },
  { url: "/media/attendance-2.webp", alt: "Attendance analytics view", caption: "Attendance records and filters" },
  { url: "/media/attendance-3.webp", alt: "Attendance mobile layout", caption: "Quick roll-call view" },
  { url: "/media/webapp-1.webp", alt: "Web app landing interface", caption: "Web application hero" },
  { url: "/media/music-1.webp", alt: "Music player home screen", caption: "Music discovery mobile UI" },
];

const CAROUSEL_TWELVE = [
  ...CAROUSEL_SAMPLE,
  { url: "/media/music-2.webp", alt: "Music player queue", caption: "Playback queue" },
  { url: "/media/music-3.webp", alt: "Music playlist screen", caption: "Curated playlists" },
  { url: "/media/music-4.webp", alt: "Music search screen", caption: "Track search" },
  { url: "/media/courier-1.webp", alt: "Courier home screen", caption: "Parcel tracking home" },
  { url: "/media/courier-2.webp", alt: "Courier shipment form", caption: "Create shipment flow" },
  { url: "/media/courier-3.webp", alt: "Courier route map", caption: "Live delivery status" },
  { url: "/media/webapp-2.webp", alt: "Web app detail screen", caption: "Detail view layout" },
];

const TABLE_ROWS = [
  { page: "Home", slug: "/", status: "Published", updated: "Today", tone: "success" as const },
  { page: "Attendance System", slug: "/work/attendance-system", status: "Published", updated: "2 days ago", tone: "success" as const },
  { page: "Design Tokens", slug: "/styleguide", status: "Active", updated: "Just now", tone: "accent" as const },
  { page: "Services Draft", slug: "/services", status: "Draft", updated: "Pending", tone: "warning" as const },
];

export function StyleguideShowcase() {
  const [chipSelected, setChipSelected] = useState(true);
  const [segTab, setSegTab] = useState("overview");
  const [lineTab, setLineTab] = useState("overview");
  const [checked, setChecked] = useState(true);
  const [radio, setRadio] = useState("warm");
  const [switchOn, setSwitchOn] = useState(true);
  const [sliderVal, setSliderVal] = useState(60);
  const [selectVal, setSelectVal] = useState("fade-up");
  const [page, setPage] = useState(2);
  const [modalOpen, setModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [carouselMode, setCarouselMode] = useState<"fade" | "slide">("fade");
  const [carouselCount, setCarouselCount] = useState<"5" | "12">("5");
  const [carouselInterval, setCarouselInterval] = useState(2000);
  const [carouselAuto, setCarouselAuto] = useState(true);
  const [adminNav, setAdminNav] = useState("dashboard");

  return (
    <div className="min-h-screen bg-[color:var(--nm-surface)] text-[color:var(--nm-ink)] pb-24">
      {/* Top sticky glass bar — never fades */}
      <header className="nm-header-glass sticky top-0 z-[var(--z-header)]" data-scrolled="true">
        <div className="page-container h-16 md:h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="nm-btn h-10 px-4 text-sm inline-flex items-center gap-2 shrink-0"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Portfolio</span>
            </Link>
            <span className="font-[family-name:var(--font-display)] font-black tracking-[-0.03em] text-base md:text-lg truncate">
              Soft-UI Design System
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <SoftBadge tone="accent">v2 · Zero Stroke</SoftBadge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="page-container pt-10 md:pt-14 space-y-14">
        {/* Hero Title */}
        <section className="space-y-4 max-w-[72ch]">
          <SoftBadge tone="neutral">Prashant Deuja · Shared Token System</SoftBadge>
          <h1 className="font-[family-name:var(--font-display)] font-black tracking-[-0.035em] leading-[1.02] text-[clamp(2.4rem,5.4vw,4.25rem)]">
            Product UI Styleguide
          </h1>
          <p className="text-base md:text-lg leading-[1.6] text-[color:var(--nm-muted)]">
            One borderless soft-UI token sheet shared by both the public portfolio and the admin studio. Depth comes strictly from light, warm shadow pairs, and subtle surface tint—with zero borders on cards or buttons in any state.
          </p>
        </section>

        {/* Row 1: Color Tokens + Typography Scale */}
        <SectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 space-y-5" data-reveal-item style={{ ["--reveal-index" as string]: 0 }}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[-0.02em]">
              Color Tokens
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
              {COLOR_TOKENS.map((c) => (
                <div key={c.token} className="flex flex-col items-center text-center gap-2.5">
                  <div
                    className={`h-20 w-20 rounded-[22px] shadow-[var(--nm-elev-3)] ${c.swatchClass}`}
                    aria-hidden="true"
                  />
                  <div className="space-y-0.5">
                    <p className="text-sm font-bold text-[color:var(--nm-ink)]">{c.name}</p>
                    <p className="text-[10px] font-mono text-[color:var(--nm-muted)] leading-tight">
                      {c.lightHex === c.darkHex ? c.lightHex : `${c.lightHex} / ${c.darkHex}`}
                    </p>
                    <p className="text-[10px] font-semibold text-[color:var(--nm-accent-text)]">
                      {c.contrast}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {/* Focus ring swatch */}
            <SoftCard variant="pressed" className="p-5 flex items-center gap-5">
              <div
                aria-hidden="true"
                className="h-14 w-14 rounded-full bg-[color:var(--nm-surface)] shrink-0"
                style={{ boxShadow: "var(--nm-focus-ring)" }}
              />
              <div className="space-y-1">
                <p className="text-sm font-bold text-[color:var(--nm-ink)]">
                  Focus-Visible Glow Ring
                </p>
                <p className="text-xs text-[color:var(--nm-muted)]">
                  Only exception to zero-stroke: 2.5px high-contrast outer ring (#A8320A light / #FB923C dark) + soft orange glow (&ge; 3:1).
                </p>
              </div>
            </SoftCard>
          </div>

          <div className="lg:col-span-6 space-y-5" data-reveal-item style={{ ["--reveal-index" as string]: 1 }}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[-0.02em]">
              Typography Scale
            </h2>
            <SoftCard elevation={2} className="p-6 md:p-8 space-y-4">
              {[
                { label: "Display", spec: "Archivo 900 · clamp(2.5–4.5rem)", cls: "font-[family-name:var(--font-display)] text-4xl md:text-5xl font-black tracking-[-0.035em] leading-none" },
                { label: "Heading 1", spec: "Archivo 800 · clamp(2.1–3.25rem)", cls: "font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-[-0.03em]" },
                { label: "Heading 2", spec: "Archivo 800 · clamp(1.6–2.25rem)", cls: "font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em]" },
                { label: "Heading 3", spec: "Archivo 700 · 1.25rem (20px)", cls: "font-[family-name:var(--font-display)] text-xl font-bold" },
                { label: "Body", spec: "Plus Jakarta Sans 400 · 1rem (16px / 1.6)", cls: "text-base text-[color:var(--nm-muted)] leading-[1.6]" },
                { label: "Small", spec: "Plus Jakarta Sans 500 · 0.875rem (14px)", cls: "text-sm font-medium text-[color:var(--nm-muted)]" },
                { label: "Caption", spec: "Plus Jakarta Sans 600 · 0.75rem (12px)", cls: "text-xs font-semibold uppercase tracking-wider text-[color:var(--nm-muted)]" },
              ].map((row) => (
                <div key={row.label} className="flex flex-wrap items-baseline justify-between gap-3 py-1">
                  <span className={row.cls}>{row.label}</span>
                  <span className="text-xs font-mono text-[color:var(--nm-muted)] tabular-nums">
                    {row.spec}
                  </span>
                </div>
              ))}
            </SoftCard>
          </div>
        </SectionReveal>

        {/* Row 2: Spacing + Radius + Elevation 1-5 + Inset 1-3 */}
        <SectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5" data-reveal-item style={{ ["--reveal-index" as string]: 0 }}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[-0.02em]">
              Spacing (8px Base)
            </h2>
            <SoftCard elevation={2} className="p-6 space-y-3">
              {[
                { name: "--space-1", px: 4 },
                { name: "--space-2", px: 8 },
                { name: "--space-3", px: 16 },
                { name: "--space-4", px: 24 },
                { name: "--space-5", px: 32 },
                { name: "--space-6", px: 48 },
                { name: "--space-7", px: 64 },
              ].map((s) => (
                <div key={s.name} className="flex items-center gap-4">
                  <span className="text-xs font-mono text-[color:var(--nm-muted)] w-24 shrink-0">
                    {s.name}
                  </span>
                  <div
                    className="h-5 rounded-[6px] bg-gradient-to-r from-[var(--nm-primary)] to-[var(--nm-primary-hi)] shadow-[var(--nm-elev-1)]"
                    style={{ width: `${s.px * 3}px`, maxWidth: "100%" }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-bold tabular-nums text-[color:var(--nm-ink)]">
                    {s.px}px
                  </span>
                </div>
              ))}
            </SoftCard>
          </div>

          <div className="lg:col-span-3 space-y-5" data-reveal-item style={{ ["--reveal-index" as string]: 1 }}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[-0.02em]">
              Radius
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "xs", px: "6px" },
                { label: "sm", px: "10px" },
                { label: "md", px: "16px" },
                { label: "lg", px: "22px" },
                { label: "xl", px: "28px" },
                { label: "pill", px: "9999px" },
              ].map((r) => (
                <div
                  key={r.label}
                  className="h-16 bg-[color:var(--nm-surface-raised)] shadow-[var(--nm-elev-2)] flex flex-col items-center justify-center text-xs font-bold"
                  style={{ borderRadius: r.px }}
                >
                  <span>{r.label}</span>
                  <span className="font-mono font-normal text-[color:var(--nm-muted)] text-[10px]">
                    {r.px}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-5" data-reveal-item style={{ ["--reveal-index" as string]: 2 }}>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[-0.02em]">
              Elevation 1–5 &amp; Inset 1–3
            </h2>
            <div className="space-y-3">
              {([1, 2, 3, 4, 5] as const).map((lvl) => (
                <div
                  key={lvl}
                  className="rounded-[18px] bg-[color:var(--nm-surface-raised)] px-5 py-3 flex items-center justify-between text-sm font-semibold"
                  style={{ boxShadow: `var(--nm-elev-${lvl})` }}
                >
                  <span>Level {lvl}</span>
                  <span className="text-xs font-mono text-[color:var(--nm-muted)]">
                    --nm-elev-{lvl}
                  </span>
                </div>
              ))}
              <div className="grid grid-cols-3 gap-2.5 pt-2">
                {([1, 2, 3] as const).map((lvl) => (
                  <div
                    key={lvl}
                    className="rounded-[14px] bg-[color:var(--nm-surface-sunk)] px-3 py-3 text-center text-xs font-semibold text-[color:var(--nm-muted)]"
                    style={{ boxShadow: `var(--nm-inset-${lvl})` }}
                  >
                    Inset {lvl}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </SectionReveal>

        {/* Row 3: Buttons & States */}
        <SectionReveal className="space-y-5">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[-0.02em]">
            Buttons &amp; States
          </h2>
          <SoftCard elevation={2} className="p-6 md:p-8 flex flex-wrap items-center gap-4">
            <SoftButton variant="primary">
              <Send className="h-4 w-4" aria-hidden="true" />
              Primary Action
            </SoftButton>
            <SoftButton variant="primary" loading>
              Saving
            </SoftButton>
            <SoftButton variant="primary" disabled>
              Disabled
            </SoftButton>
            <SoftButton variant="secondary">Secondary</SoftButton>
            <SoftButton variant="secondary" disabled>
              Disabled
            </SoftButton>
            <SoftButton variant="ghost">Ghost Action</SoftButton>
            <SoftTooltip content="Tooltip with high contrast">
              <SoftButton variant="icon" aria-label="Notifications">
                <Bell className="h-4 w-4" aria-hidden="true" />
              </SoftButton>
            </SoftTooltip>
            <SoftDropdown
              label="Actions Menu"
              items={[
                { id: "dup", label: "Duplicate section", onSelect: () => setToastMsg("Duplicated demo item") },
                { id: "exp", label: "Export JSON", onSelect: () => setToastMsg("Export triggered") },
              ]}
            />
            <SoftButton variant="secondary" onClick={() => setModalOpen(true)}>
              Open Modal
            </SoftButton>
          </SoftCard>
        </SectionReveal>

        {/* Row 4: Inputs + Controls + Chips + Tabs */}
        <SectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <SoftCard elevation={2} className="lg:col-span-6 p-6 md:p-8 space-y-5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[-0.02em]">
              Form Controls
            </h2>
            <SoftInput
              label="Search"
              placeholder="Search projects or assets..."
              leadingIcon={<Search className="h-4 w-4" aria-hidden="true" />}
            />
            <SoftInput
              label="Email (error state)"
              defaultValue="invalid-email"
              error="Please enter a valid email address"
            />
            <SoftSelect
              label="Reveal Animation Style"
              value={selectVal}
              onChange={(e) => setSelectVal(e.target.value)}
              options={[
                { value: "fade-up", label: "Fade + slight upward lift" },
                { value: "fade", label: "Fade only" },
                { value: "none", label: "None" },
              ]}
            />
            <SoftTextarea
              label="Message"
              rows={3}
              placeholder="Recessed soft-UI textarea with focus glow..."
            />
            <div className="flex flex-wrap items-center gap-6 pt-1">
              <SoftCheckbox checked={checked} onChange={setChecked} label="Autoplay enabled" />
              <SoftSwitch checked={switchOn} onChange={setSwitchOn} label="Section fade" />
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <SoftRadio name="surface-tone" value="warm" checked={radio === "warm"} onChange={setRadio} label="Warm Alabaster" />
              <SoftRadio name="surface-tone" value="dark" checked={radio === "dark"} onChange={setRadio} label="Warm Charcoal" />
            </div>
            <SoftSlider
              label="Scroll Reveal Duration"
              value={sliderVal * 10}
              min={200}
              max={1000}
              step={50}
              onChange={(v) => setSliderVal(v / 10)}
              unit="ms"
            />
          </SoftCard>

          <div className="lg:col-span-6 space-y-8">
            <SoftCard elevation={2} className="p-6 md:p-8 space-y-5">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[-0.02em]">
                Chips &amp; Badges
              </h2>
              <div className="flex flex-wrap gap-3">
                <SoftChip icon={<Filter className="h-3.5 w-3.5" aria-hidden="true" />}>Filter</SoftChip>
                <SoftChip
                  selected={chipSelected}
                  onClick={() => setChipSelected((s) => !s)}
                  icon={<Check className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  {chipSelected ? "Selected" : "Toggle me"}
                </SoftChip>
                <SoftChip disabled>Disabled</SoftChip>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <SoftBadge tone="neutral">Neutral</SoftBadge>
                <SoftBadge tone="accent">Featured</SoftBadge>
                <SoftBadge tone="success">Published</SoftBadge>
                <SoftBadge tone="warning">Draft</SoftBadge>
                <SoftBadge tone="error">Blocked</SoftBadge>
              </div>
            </SoftCard>

            <SoftCard elevation={2} className="p-6 md:p-8 space-y-6">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[-0.02em]">
                Tabs (Segmented &amp; Underline)
              </h2>
              <SoftTabs
                ariaLabel="Segmented tabs example"
                activeId={segTab}
                onChange={setSegTab}
                tabs={[
                  { id: "overview", label: "Overview" },
                  { id: "tokens", label: "Tokens" },
                  { id: "motion", label: "Motion" },
                ]}
              />
              <SoftTabs
                variant="underline"
                ariaLabel="Underline tabs example"
                activeId={lineTab}
                onChange={setLineTab}
                tabs={[
                  { id: "overview", label: "Overview" },
                  { id: "states", label: "States" },
                  { id: "contrast", label: "Contrast" },
                ]}
              />
            </SoftCard>
          </div>
        </SectionReveal>

        {/* Row 5: Alerts, Cards (Raised / Pressed / Stacked), Feedback */}
        <SectionReveal className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[-0.02em]">
              Alerts &amp; Toasts
            </h2>
            <SoftAlert tone="success">Changes published to Cloudflare Workers.</SoftAlert>
            <SoftAlert tone="warning">Autoplay 2000ms is fast for captions — adjustable per gallery.</SoftAlert>
            <SoftAlert tone="error">Upload blocked: invalid image signature.</SoftAlert>
            <SoftButton
              variant="secondary"
              onClick={() => setToastMsg("Saved draft snapshot v4.")}
            >
              Trigger live toast
            </SoftButton>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[-0.02em]">
              Cards (Raised, Pressed &amp; Stacked)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-5">
              <SoftCard variant="stacked" className="p-6 flex items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <SoftAvatar src="/media/portrait-avatar.webp" alt="Prashant Deuja" fallback="PD" size="sm" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--nm-accent-text)]">
                      Stacked Card
                    </span>
                  </div>
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                    Layered Depth
                  </h3>
                  <p className="text-xs text-[color:var(--nm-muted)] leading-relaxed">
                    Zero borders. Offset bottom cards communicate grouped media &amp; collections.
                  </p>
                </div>
                <div className="nm-card-pressed h-20 w-20 shrink-0 rounded-[16px] overflow-hidden flex items-center justify-center">
                  <ImageIcon className="h-7 w-7 text-[color:var(--nm-muted)]" aria-hidden="true" />
                </div>
              </SoftCard>

              <SoftCard variant="pressed" className="p-6 space-y-4">
                <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                  Pressed Well &amp; Progress
                </h3>
                <SoftProgress value={78} label="Design system rollout" />
                <div className="space-y-2">
                  <SoftSkeleton className="h-3.5 w-3/4" />
                  <SoftSkeleton className="h-3.5 w-1/2" />
                </div>
              </SoftCard>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <SoftPagination page={page} totalPages={4} onChange={setPage} />
              <span className="text-xs font-medium text-[color:var(--nm-muted)] tabular-nums">
                Active page: {page} of 4
              </span>
            </div>
          </div>
        </SectionReveal>

        {/* Motion 2: Live Pill-Dot Carousel */}
        <SectionReveal className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[-0.02em]">
                Motion 2 — Pill-Dot Autoplay Carousel
              </h2>
              <p className="text-sm text-[color:var(--nm-muted)] max-w-[60ch]">
                Zero next/previous arrows. Translucent blurred pill container with expanding progress timer dot, keyboard Left/Right/Home/End, swipe/drag, hover/focus/hidden pause, and counter collapse above 10 slides.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <SoftTabs
                ariaLabel="Carousel transition mode"
                activeId={carouselMode}
                onChange={(v) => setCarouselMode(v as "fade" | "slide")}
                tabs={[
                  { id: "fade", label: "Fade" },
                  { id: "slide", label: "Slide" },
                ]}
              />
              <SoftTabs
                ariaLabel="Slide count demo"
                activeId={carouselCount}
                onChange={(v) => setCarouselCount(v as "5" | "12")}
                tabs={[
                  { id: "5", label: "5 slides" },
                  { id: "12", label: "12 slides (counter)" },
                ]}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <SoftSwitch checked={carouselAuto} onChange={setCarouselAuto} label="Autoplay" />
            <div className="w-60">
              <SoftSlider
                label="Interval"
                value={carouselInterval}
                min={1000}
                max={6000}
                step={500}
                unit="ms"
                onChange={setCarouselInterval}
              />
            </div>
          </div>

          <PillCarousel
            slides={carouselCount === "12" ? CAROUSEL_TWELVE : CAROUSEL_SAMPLE}
            label="Styleguide sample carousel"
            autoplay={carouselAuto}
            intervalMs={carouselInterval}
            transition={carouselMode}
          />
        </SectionReveal>

        {/* Admin Studio Extras */}
        <SectionReveal className="space-y-5">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-extrabold tracking-[-0.02em]">
            Admin Studio Primitives (Zero Lines)
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Mini Sidebar */}
            <SoftCard elevation={2} className="lg:col-span-3 p-4 space-y-1.5">
              {[
                { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
                { id: "pages", label: "Pages", icon: FileText },
                { id: "work", label: "Case Studies", icon: Briefcase },
                { id: "theme", label: "Theme Tokens", icon: Palette },
                { id: "inbox", label: "Inbox", icon: Inbox },
                { id: "settings", label: "Settings", icon: Settings },
              ].map((item) => {
                const Icon = item.icon;
                const active = adminNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-active={active}
                    onClick={() => setAdminNav(item.id)}
                    className={`w-full flex items-center gap-3 h-10 px-4 rounded-full text-sm font-semibold ${
                      active ? "nm-tab" : "nm-btn-ghost"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </SoftCard>

            {/* Borderless Tinted Data Table + Empty State */}
            <div className="lg:col-span-9 space-y-6">
              <SoftCard elevation={2} className="p-5 overflow-x-auto">
                <p className="text-xs font-bold uppercase tracking-wider text-[color:var(--nm-muted)] mb-3">
                  Tinted-Row Data Table (no dividing lines)
                </p>
                <table className="w-full text-left border-separate border-spacing-y-2 text-sm">
                  <thead>
                    <tr className="text-xs uppercase tracking-wider text-[color:var(--nm-muted)]">
                      <th className="px-4 py-2 font-bold">Page</th>
                      <th className="px-4 py-2 font-bold">Slug</th>
                      <th className="px-4 py-2 font-bold">Status</th>
                      <th className="px-4 py-2 font-bold text-right">Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TABLE_ROWS.map((row, idx) => (
                      <tr
                        key={row.slug}
                        className={
                          idx % 2 === 0
                            ? "bg-[color:var(--nm-surface-sunk)]/75"
                            : "bg-[color:var(--nm-surface-raised)]"
                        }
                      >
                        <td className="px-4 py-3 font-semibold rounded-l-[14px]">{row.page}</td>
                        <td className="px-4 py-3 font-mono text-xs text-[color:var(--nm-muted)]">{row.slug}</td>
                        <td className="px-4 py-3">
                          <SoftBadge tone={row.tone}>{row.status}</SoftBadge>
                        </td>
                        <td className="px-4 py-3 text-right text-xs text-[color:var(--nm-muted)] rounded-r-[14px] tabular-nums">
                          {row.updated}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </SoftCard>

              <SoftEmptyState
                icon={<Sparkles className="h-5 w-5" aria-hidden="true" />}
                title="Empty State Pattern"
                description="Use recessed wells and one clear action instead of blank white cards or harsh dashed borders."
                action={<SoftButton variant="primary" size="sm">Create first entry</SoftButton>}
              />
            </div>
          </div>
        </SectionReveal>
      </main>

      <SoftModal
        open={modalOpen}
        title="Borderless Soft-UI Modal"
        description="Elevated to level 5 with Escape-key close, backdrop blur, and zero borders."
        onClose={() => setModalOpen(false)}
      >
        <div className="flex justify-end gap-3 pt-2">
          <SoftButton variant="secondary" onClick={() => setModalOpen(false)}>Close</SoftButton>
          <SoftButton
            variant="primary"
            onClick={() => {
              setModalOpen(false);
              setToastMsg("Modal action confirmed.");
            }}
          >
            Confirm
          </SoftButton>
        </div>
      </SoftModal>

      <SoftToast tone="success" message={toastMsg} onDismiss={() => setToastMsg("")} />
    </div>
  );
}
