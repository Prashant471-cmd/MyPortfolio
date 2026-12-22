# Portfolio Admin Panel & CMS — Architecture & Security Plan

> **Status:** Phase 0 (Discovery) and Phase 1 (Plan) complete — **STOPPED for approval before Phase 2 (Build).**  
> **Docs verified:** `2026-12-22` (Payload CMS 3, Sanity CMS, Strapi 5, Better Auth, Vercel Hobby, Neon Postgres, Cloudflare R2, OWASP Top 10:2025).  
> **Live domain:** `prashantdeuja.com.np` (currently GitHub Pages static-only via [.github/workflows/deploy.yml](file:///c:/Users/Acer/Desktop/PrashantProtfolio/.github/workflows/deploy.yml)).

---

## 0. Executive Summary & Hosting Reality Check

> [!IMPORTANT]
> **GitHub Pages cannot host a secure admin panel.**  
> `prashantdeuja.com.np` currently deploys static files from `./dist` via GitHub Actions to GitHub Pages. Static hosting has no runtime for Argon2id password hashing, TOTP 2FA, HttpOnly session cookies, server-side RBAC, CSRF validation, rate limiting/lockout, PostgreSQL queries, contact form ingestion, image optimization uploads, or on-demand ISR revalidation.

**Recommended direction:** Migrate runtime hosting from GitHub Pages to **Vercel Hobby** (personal, non-commercial free tier) + **Neon Postgres** (free 1 GB) + **Cloudflare R2** (free 10 GB, zero egress) — or run the exact same app in **Docker Compose + Caddy** on a single VPS (~$5/mo) if commercial freelance usage expands. Keep the existing GitHub repo for source control and CI checks. Build a **custom, lean admin panel inside Next.js App Router + Drizzle ORM + Better Auth**, reusing the exact current design tokens and React components so the public site remains visually identical unless edited in the admin.

---

## 1. Phase 0 — Repository Discovery & Content Map

### 1.1 Repo State & Hygiene Findings

- **Current stack:** React `19`, Vite `6.4.3`, Tailwind CSS `4.0`, `lucide-react` `1.16.0`, `@base-ui/react` `1.5.0`, `class-variance-authority`, `clsx`, `tailwind-merge`, `shadcn` `4.8.0`. (No router, no backend, no DB, no test suite, no ESLint config despite `"lint": "eslint ."` in [package.json](file:///c:/Users/Acer/Desktop/PrashantProtfolio/package.json).)
- **Lockfiles:** Both `package-lock.json` and `pnpm-lock.yaml` exist — Phase 2 should standardize on **`npm`** (matches CI workflow and avoids native-module hoisting issues with `sharp`/`argon2`/`pg`).
- **Git state:** Currently on `master` with **uncommitted redesign changes** (new components in `src/components/`, `src/data/portfolio.js`, `public/media/`, `dist/`). **First step of Phase 2:** commit the current redesign cleanly to a baseline commit (or branch from it) so nothing is lost before building on `feat/admin-panel`.
- **Git history secret scan:** `git log -p --all` scanned across all tracked commits (excluding lockfiles/`dist`) — **0 matches found.**
- **`.gitignore` gap:** Currently ignores `.env*.local` only — **does NOT ignore `.env`, `.env.development`, `.env.production`, `test-results/`, `playwright-report/`, or `dist/`.** Must be hardened before adding any secrets.
- **Unused legacy files:** `src/components/ui/button.jsx`, `public/placeholder*.jpg/svg`, original uncompressed PNGs (`public/mypic.png` = `2,988 KB`, `public/LogoMyself.png` = `184 KB`, etc. — keep as archival backup or migrate into R2 and remove from repo in cleanup).

### 1.2 Complete Inventory of Existing Public Site

| File | Role | Hardcoded Content / Links / Assets Mapped to CMS |
| :--- | :--- | :--- |
| [index.html](file:///c:/Users/Acer/Desktop/PrashantProtfolio/index.html) | Shell & SEO | `<title>`, meta description, author, canonical `https://prashantdeuja.com.np/`, `favicon.svg`, OG/Twitter tags, `og-image.png`, Google Fonts (`Archivo`, `Plus Jakarta Sans`), JSON-LD `Person` schema |
| [src/index.css](file:///c:/Users/Acer/Desktop/PrashantProtfolio/src/index.css) | Single source of truth tokens | 14 color tokens (`--color-ink: #1d1d1f`, `--color-ink-hover: #303034`, `--color-canvas: #f5f5f7`, `--color-surface: #ffffff`, `--color-surface-subtle: #eaeaef`, `--color-grey: #aaaaaa`, `--color-border: #d2d2d7`, `--color-muted: #5c5c61`, `--color-muted-on-dark: #c4c4c8`, `--color-accent: #007aff`, `--color-accent-text: #005bbf`, `--color-accent-on-dark: #52a5ff`, `--color-status-ok`, `--color-status-bg`), 2 fonts, 9 spacing steps (`4–128px`), 4 radii, 3 shadows, `--container-max: 1280px`, motion durations & easing |
| [src/data/portfolio.js](file:///c:/Users/Acer/Desktop/PrashantProtfolio/src/data/portfolio.js) | All data | `profile` (name, monogram, role, valueProp, location, email, availability pill, about heading/paragraphs/resume, 3 socials); `projects` (4 published case studies w/ slug, title, subtitle, year, role, tools, layout, overview, problem, myRole, 3 process steps, 2 decisions, outcome, liveUrl/repoUrl, gallery w/ alt+caption); `capabilities` (4 accordion rows w/ details, tools, previews); `skillsList` (8 items); `stackGroups` (3 groups incl. HTML, CSS, GitHub); `timeline` (3 education entries incl. SEE Lamjung 2022); `certifications` (4 real courses from resume) |
| [Header.jsx](file:///c:/Users/Acer/Desktop/PrashantProtfolio/src/components/Header.jsx) | Sticky top nav | Monogram `PD.`, availability pill (`Open to internships`), nav items (`Work [4]`, `Process [4]`, `About`), `Contact` CTA button w/ `MessageSquare` icon |
| [Hero.jsx](file:///c:/Users/Acer/Desktop/PrashantProtfolio/src/components/Hero.jsx) | Hero section | Two-tone display wordmark (`PRASHANT` / `DEUJA`), portrait (`portrait-hero.webp`, `portrait-hero-sm.webp`), role, 1-line value prop, `View my work` CTA (`LayoutGrid`), 3 social pills (`LinkedIn`, `GitHub`, `Email`) |
| [WorkSection.jsx](file:///c:/Users/Acer/Desktop/PrashantProtfolio/src/components/WorkSection.jsx) | Selected work grid | Heading, subtitle, dynamic count label, 4 cards (`Attendance System`, `melo Web App`, `Courier Management`, `melo Mobile UI`) with layout types (`desktop`, `dual-web`, `dual-phone`), year, role, outcome/placeholder status, `View case study` (`BookOpen`) |
| [ProcessAccordion.jsx](file:///c:/Users/Acer/Desktop/PrashantProtfolio/src/components/ProcessAccordion.jsx) | Skills & process | Heading, subtitle, 4 interactive dark-slab rows (`UI/UX Design`, `Front-end Development`, `Design Systems`, `Research & Testing`), bullets, tools, floating project preview images, `Plus`/`X` icons |
| [AboutSection.jsx](file:///c:/Users/Acer/Desktop/PrashantProtfolio/src/components/AboutSection.jsx) | About & timeline | Heading, lead statement, 2 paragraphs, resume note/link, 8 skill chips, 3 timeline entries, 3 stack groups |
| [ContactFooter.jsx](file:///c:/Users/Acer/Desktop/PrashantProtfolio/src/components/ContactFooter.jsx) | Closing CTA & footer | Availability pill, heading, invitation copy, `Email me` (`Send`), `Copy email` button w/ copied confirmation, email + location, dark avatar pill (`portrait-avatar.webp` + full name), 3 social pills, copyright |
| [CaseStudyView.jsx](file:///c:/Users/Acer/Desktop/PrashantProtfolio/src/components/CaseStudyView.jsx) | Case study detail | `Back to work` (`LayoutGrid`), `Live site` (`ExternalLink`), `Source code` (`Code2`), subtitle, title, overview, metadata card (`Role`, `Year`, `Tools`), interactive gallery w/ `ChevronLeft`/`ChevronRight`, `01 Problem`, `02 My role`, `03 Process`, `04 Key decisions`, `05 Outcome & learnings`, Next project link (`BookOpen`) |
| [BackToTop.jsx](file:///c:/Users/Acer/Desktop/PrashantProtfolio/src/components/BackToTop.jsx) | Utility button | Floating `#171717` button w/ `ChevronUp` |

**Assets in `public/media/` (17 optimized WebPs = `573.1 KB` total):** `portrait-hero.webp`, `portrait-hero-sm.webp`, `portrait-avatar.webp`, `attendance-1..3.webp`, `webapp-1..3.webp`, `courier-1..4.webp`, `music-1..4.webp` + `favicon.svg` + `og-image.png`.

**Additional projects discovered in Resume PDF (seed as `draft` in Phase 2 until screenshots/links are uploaded):**
- **DOTM Website Redesign (2026, Figma)** — Department of Transport Management responsive redesign, component system w/ variants & interaction states, interactive prototype.
- **TMTN — Take me to Nepal (2026, Figma)** — Tour & travel agency landing page UX redesign.
- **Restaurant Website (2025, Figma, Canva)** — Responsive website (menu, reservations, contact) with iterative layout testing for menu discoverability.
- **Personal Portfolio (`prashantdeuja.com.np`, 2026, Figma, Canva)** — Responsive personal brand & design system.
- *(Note: `Courier Management System` exists in live assets but is omitted from the resume PDF; confirm whether to keep published or draft. Phone number from resume PDF is **intentionally omitted** from public code to avoid scraper spam unless explicitly requested.)*

### 1.3 Content Model Mapping (Existing → Editable CMS)

| Current Static Structure | Mapped CMS Entity |
| :--- | :--- |
| `index.html` head + `profile` + `ContactFooter` socials | `site_settings` (singleton) + `navigation_items` + `social_links` + `seo_meta` |
| `src/index.css` `:root` tokens | `theme_tokens` (versioned singleton) |
| Home view (`Hero`, `Work`, `Process`, `About`, `CTA`) | `pages` (`slug: "/"`) → ordered `page_blocks[]` |
| `projects[]` + `CaseStudyView` | `case_studies` → ordered `case_study_blocks[]` |
| `public/media/*.webp`, `favicon.svg`, `og-image.png` | `media_assets` (+ `media_usages` ref tracker) |
| *(New)* Contact form submissions | `contact_messages` (private, RBAC-gated) |
| *(New)* Revisions, Auth, Logs, Redirects | `revisions`, `users`, `sessions`, `two_factor`, `audit_logs`, `redirects`, `rate_limits` |

---

## 2. Build-vs-Integrate Decision (Docs Verified `2026-12-22`)

| Criterion | Custom: Next.js + Drizzle + Postgres + Better Auth **(Recommended)** | Payload CMS 3 (MIT, Next.js + Postgres) | Sanity CMS (Hosted Free Tier) | Strapi 5 (MIT, Self-hosted) |
| :--- | :--- | :--- | :--- | :--- |
| **Hosting & cost** | **$0/mo** (Vercel Hobby + Neon Free + R2 Free) or **$5/mo VPS** | $0/mo (Vercel + Neon + R2) — heavier serverless bundle | $0/mo Free tier (hard caps → HTTP 402!) | **$10–25/mo VPS** (4 GB RAM minimum w/ Postgres recommended) |
| **RBAC (`owner` + `editor`)** | ✅ Exact server-enforced roles | ✅ TypeScript access control | ❌ **Free tier only has Admin & Viewer** (`Editor` requires $15/seat/mo Growth!) | ✅ Built-in RBAC |
| **Private Contact Inbox** | ✅ Encrypted/private Postgres table | ✅ Access-controlled collection | ❌ **Free tier = public datasets only** | ✅ Private Postgres |
| **Mandatory TOTP 2FA** | ✅ Turnkey via **Better Auth `twoFactor` plugin** | ⚠️ Custom hooks/endpoints required (not built-in turnkey) | Delegated to Sanity account | ⚠️ Custom/enterprise |
| **Argon2id + "Log out everywhere"** | ✅ Native (Better Auth custom hasher + DB session revocation) | ⚠️ Uses bcrypt by default; custom strategy for Argon2id | Managed externally | Managed externally |
| **Split Live Preview (360/768/1440) + Undo/Redo** | ✅ Tailored directly to your tokens & blocks | ⚠️ Live preview exists; undo/redo & viewport UX limited | ✅ Strong Presentation tool | ⚠️ Live Preview gated/extra config |
| **Theme Token Editor + Live 4.5:1 Contrast Warning** | ✅ First-class custom UI + live WCAG checker | ⚠️ Needs custom React admin field components | ⚠️ Custom Studio plugin | ⚠️ Custom plugin |
| **Safe Scoped Custom CSS (PostCSS AST)** | ✅ Full control, never loads in `/admin` | ⚠️ Needs custom hook + sanitizer | N/A | N/A |
| **JSON Full-Site Export/Import + Audit Log** | ✅ Built into core schema | ⚠️ Needs custom endpoints & audit hooks | Dataset export CLI only | Transfer CLI / Enterprise audit |
| **Preserves Exact Portfolio Design** | ✅ 100% pixel-identical CSS tokens & JSX components | ✅ High (Local API + RSC) | ✅ High | ✅ Separate frontend |
| **Trade-off / Effort** | **Higher upfront code**, zero framework fights, full security ownership | Medium code, steeper Payload UI customization friction | Lowest setup, **fails RBAC + private inbox requirements on free tier** | Heavy ops footprint for 1–2 users |

### Recommendation
**Build a custom Next.js 15 App Router admin panel backed by PostgreSQL (Neon), Drizzle ORM, Better Auth, and Cloudflare R2.**  
Why:
1. It is the **only free-tier-viable option** that actually satisfies **every single security & UX requirement** (`owner`/`editor` RBAC, private contact inbox, mandatory TOTP 2FA, Argon2id, "log out everywhere", audit log, undo/redo, live WCAG contrast checker, PostCSS-sanitized scoped CSS, and full-site JSON backup/restore) without fighting CMS plugin boundaries or hitting paid seat/dataset gates.
2. You already know React + Tailwind v4 — porting the current components into Next.js App Router keeps the exact visual design pixel-for-pixel while delivering true static/ISR performance (`revalidateTag`) and zero client-side data waterfalls.
3. Because we use standard PostgreSQL + S3-compatible R2 + Node.js, **there is zero vendor lock-in** (deploys identically to Vercel or a single Docker Compose VPS).

*(Note: Verify exact compatible versions of `next`, `drizzle-orm`, `better-auth`, `@node-rs/argon2`, `sharp`, `file-type`, `postcss`, `sanitize-html`, `zod`, `@dnd-kit/core` at install time in Phase 2.)*

---

## 3. Unsafe / Unrealistic Requirements & Safe Alternatives

| Request | Risk / Limitation | Safe Alternative Adopted |
| :--- | :--- | :--- |
| **GitHub Pages hosting** | Static-only; cannot execute auth, DB, cookies, uploads, or rate limiting | Migrate `prashantdeuja.com.np` DNS to **Vercel** (or VPS + Caddy); keep GitHub for git & CI |
| **`custom` block with arbitrary HTML/JS** | Stored XSS → admin cookie/session hijack, defacement | **Structured visual custom block** (grid/card layout, badge, heading, sanitized rich text, image, CTA, token spacing) — **zero arbitrary JS** |
| **Custom CSS** | Data exfiltration via `url()`, `@import` loading, clickjacking overlays, hiding admin controls | **PostCSS AST sanitizer**: strip `@import`, `@font-face`, `expression()`, `behavior`, external `url()`s (only own media origin or stripped), scope every selector inside `[data-portfolio-root]`, **never load on `/admin`** |
| **Figma embeds** | Arbitrary `<iframe>` opens phishing/XSS/tracking risk | Strict URL allowlist (`https://www.figma.com/`, `https://embed.figma.com/`), `sandbox="allow-scripts allow-same-origin allow-popups"`, matching CSP `frame-src` |
| **SVG media uploads** | Embedded `<script>` / `onload` / `<foreignObject>` XSS | Allow raster uploads (`png`, `jpg`, `webp`, `avif`, `gif`) re-encoded via `sharp` to strip EXIF/metadata; restrict `favicon.svg` to `owner` only with strict `DOMPurify` SVG sanitization + served via `nosniff` |
| **Per-minute scheduled publishing on Vercel Hobby** | Vercel Hobby free cron runs max once/day | **Dual mechanism:** (1) Public queries always filter `status = 'published' AND (published_at IS NULL OR published_at <= now())` so timing is accurate even without cron; (2) **GitHub Actions scheduled workflow (every 10–15 min)** or Cloudflare Worker calls `POST /api/cron/publish` w/ HMAC `CRON_SECRET` to trigger `revalidateTag` |
| **In-memory rate limiting** | Resets across serverless cold starts/instances | **PostgreSQL-backed `rate_limits` table** (atomic upsert + window reset) or optional Upstash Redis free tier |
| **Vercel Hobby commercial use** | ToS prohibits commercial business hosting on Hobby | Fine for personal job-seeking portfolio; switch to **Vercel Pro** or **$5/mo VPS (Docker + Caddy)** if running commercial client business through it |
| **Deleting "in-use" media** | Causes broken images across live/draft pages | Server checks `media_usages` join table across published **and** draft blocks/SEO/settings before allowing delete; returns 409 listing exact references |

---

## 4. System Architecture

```mermaid
flowchart LR
  Visitor["Public Visitor\n(prashantdeuja.com.np)"] --> Edge["Next.js App Router\n(ISR / Static Cache)"]
  Edge -- "Cache Miss / Revalidate" --> DB[("PostgreSQL (Neon)\nDrizzle ORM")]
  Visitor -- "Contact Form POST\n(Turnstile + Rate Limit)" --> API["Route Handlers\n(/api/*)"]
  Visitor --> CDN["Media CDN\n(media.prashantdeuja.com.np\nCloudflare R2)"]

  Owner["Owner / Editor\n(/admin — noindex)"] --> Auth["Better Auth\n(Argon2id + Mandatory TOTP 2FA\nHttpOnly Cookies)"]
  Auth --> API
  API --> Sanitize["Zod + sanitize-html +\nPostCSS AST + file-type + sharp"]
  Sanitize --> DB
  Sanitize --> R2["Cloudflare R2\n(Private Write, Public Read)"]
  Sanitize -- "onPublish / restore" --> Reval["revalidateTag()\nInstant Public Update"]
  API --> Email["Resend / SMTP\n(Password Reset + Contact Alerts)"]
  Cron["GitHub Actions Cron\n(CRON_SECRET)"] --> API
```

- **Public reads:** Next.js Server Components read published rows using `unstable_cache` tagged by `pages`, `case-studies`, `theme`, `settings`, `navigation`. When an admin publishes, restores a version, changes theme tokens, or updates nav/settings, `revalidateTag()` purges only affected tags immediately — **static speed (Lighthouse 90+) with instant updates.**
- **Admin writes:** All mutations live behind `/api/admin/*` and Server Actions checking: (1) valid unexpired session, (2) verified 2FA (`twoFactorVerified`), (3) role (`owner` vs `editor`), (4) CSRF Origin/header check, (5) rate limit, (6) Zod schema validation, (7) content/CSS/file sanitization, (8) DB transaction writing both state + `audit_logs` + `revisions`.

---

## 5. Content Model & PostgreSQL Schema (Drizzle ORM)

All database changes use **versioned SQL migrations (`drizzle/*.sql`)** with paired **down/rollback scripts (`drizzle/rollbacks/*.sql`)**.

### 5.1 Auth, RBAC & Security Tables
- `users`: `id (uuid pk)`, `email (unique)`, `name`, `role ('owner' | 'editor')`, `two_factor_enabled (bool, mandatory before admin access)`, `must_enroll_2fa (bool)`, `failed_login_count (int)`, `locked_until (timestamptz)`, `created_at`, `updated_at`
- `accounts` *(Better Auth)*: stores `password_hash` (Argon2id), provider metadata
- `sessions` *(Better Auth)*: `id`, `user_id (fk)`, `token_hash`, `ip_hash`, `user_agent`, `expires_at`, `revoked_at`, `created_at` (supports **"Log out everywhere"** by revoking all rows for `user_id`)
- `two_factor` *(Better Auth)*: `secret_encrypted (AES-256-GCM via BETTER_AUTH_SECRET)`, `backup_codes_hashed`
- `verifications` *(Better Auth)*: hashed single-use password-reset tokens (15-min expiry, invalidated on use)
- `audit_logs` (**append-only**): `id`, `actor_user_id (nullable fk)`, `action` (e.g., `auth.login.ok`, `auth.login.fail`, `auth.lockout`, `auth.2fa.verify`, `auth.logout_all`, `page.publish`, `revision.restore`, `theme.update`, `media.upload`, `media.delete`, `message.delete`, `backup.export`, `backup.import`), `entity_type`, `entity_id`, `summary`, `diff_json`, `ip_hash`, `user_agent`, `created_at`
- `rate_limits`: `key (pk)` (e.g. `login:ip`, `login:email`, `contact:ip`, `reset:email`), `count (int)`, `window_ends_at (timestamptz)`

### 5.2 Core CMS Tables
- `site_settings` *(singleton, id = 1)*: `site_name`, `monogram`, `first_name`, `last_name`, `role_title`, `value_prop`, `location`, `email`, `availability_label`, `availability_enabled`, `favicon_media_id`, `default_og_media_id`, `language`, `analytics_id (validated regex)`, `robots_txt`, `copyright_text`, `updated_at`
- `theme_tokens` *(singleton + revisions)*: `colors_json` (all 11 approved tokens), `fonts_json` (`display`, `sans` from safe Google Font allowlist), `type_scale_json`, `spacing_json`, `radii_json`, `shadows_json`, `container_max`, `custom_css_raw`, `custom_css_sanitized`, `updated_at`
- `navigation_items`: `id`, `location ('header' | 'footer')`, `label`, `href`, `icon_name (Lucide allowlist)`, `is_cta (bool)`, `show_count_from (nullable 'work' | 'process')`, `open_new_tab (bool)`, `sort_order (int)`, `visible (bool)`
- `social_links`: `id`, `label`, `href`, `icon_name`, `placement ('hero' | 'footer' | 'both')`, `sort_order`, `visible`
- `pages`: `id`, `slug (unique)`, `title`, `status ('draft' | 'scheduled' | 'published')`, `published_at`, `scheduled_for`, `draft_blocks_json`, `published_blocks_json`, `seo_title`, `seo_description`, `seo_og_media_id`, `seo_canonical`, `seo_noindex (bool)`, `is_home (bool)`, `updated_by`, `updated_at`
- `case_studies`: `id`, `slug (unique)`, `title`, `subtitle`, `year`, `role`, `timeline`, `tools_json`, `card_layout ('desktop' | 'dual-web' | 'dual-phone')`, `card_media_ids_json`, `overview`, `outcome_summary`, `outcome_is_placeholder (bool)`, `live_url`, `repo_url`, `figma_url`, `status ('draft' | 'scheduled' | 'published')`, `published_at`, `scheduled_for`, `sort_order`, `featured (bool)`, `draft_blocks_json`, `published_blocks_json`, `seo_title`, `seo_description`, `seo_og_media_id`, `seo_canonical`, `updated_by`, `updated_at`
- `revisions`: `id`, `entity_type ('page' | 'case_study' | 'theme' | 'settings')`, `entity_id`, `version_number (int)`, `snapshot_json`, `change_note`, `created_by`, `created_at` (enables 1-click restore of any older snapshot!)
- `media_assets`: `id`, `storage_key_base`, `filename`, `mime_type`, `bytes`, `width`, `height`, `variants_json` (`webp`/`avif` responsive sizes: `400`, `800`, `1360`), `alt_text (NOT NULL — required!)`, `tags_json`, `uploaded_by`, `created_at`, `updated_at`
- `media_usages`: `media_id (fk)`, `entity_type`, `entity_id`, `field_path` (unique composite PK; prevents deleting used images!)
- `redirects`: `id`, `from_path (unique)`, `to_path`, `status_code (301 | 302)`, `enabled`, `created_at`
- `contact_messages`: `id`, `name`, `email`, `subject`, `body`, `status ('unread' | 'read' | 'archived')`, `spam_score`, `ip_hash`, `created_at` (never public!)

### 5.3 Supported Block Schemas (Zod Discriminated Unions)

- **Page builder blocks (13 types):**
  `hero`, `about`, `skills`, `experience_timeline`, `case_study_grid`, `testimonials`, `logos_clients`, `gallery`, `rich_text`, `cta`, `contact_form`, `faq`, `custom_block`  
  *Every block carries shared config:* `{ id, type, visible, variant, backgroundToken, paddingTopToken, paddingBottomToken, containerWidth, data }` — all layout/background/spacing values constrained to your design token scale (`--color-canvas`, `--color-surface`, `--color-surface-subtle`, `--color-ink`; `--space-6`–`--space-9`).
- **Case study editor blocks (9 types):**
  `text`, `image`, `gallery`, `video` (allowlisted YouTube/Vimeo/MP4 from R2), `quote`, `metrics`, `figma_embed` (allowlisted Figma URL), `before_after`, `process_steps`.

### 5.4 Role Permissions Matrix

| Action | `owner` | `editor` | Public |
| :--- | :---: | :---: | :---: |
| View published site, submit contact form | ✅ | ✅ | ✅ |
| Edit drafts, pages, case studies, upload/rename media | ✅ | ✅ | ❌ |
| Publish / schedule / restore versions | ✅ | ✅ (configurable) | ❌ |
| Edit Theme tokens & scoped Custom CSS | ✅ | ❌ (`owner` only) | ❌ |
| View / manage Contact Inbox & delete messages | ✅ | ❌ (`owner` only) | ❌ |
| Delete unused media | ✅ | ✅ | ❌ |
| Manage users, roles, redirects, SEO globals, backups (import/export), audit log | ✅ | ❌ (`owner` only) | ❌ |

---

## 6. Editing Experience (Senior UX Design)

- **Admin shell:** Left collapsible sidebar (`Dashboard`, `Pages`, `Case Studies`, `Media Library`, `Navigation`, `Theme & CSS`, `SEO & Settings`, `Inbox` w/ unread badge, `Audit Log` & `Backups`, `Security & 2FA`) + top action bar (`Status pill`, `Undo`, `Redo`, `Save Draft`, `Preview`, `Publish`, `User Menu`). Responsive drawer on mobile (`360px–768px`).
- **Dashboard:** Quick actions (`New case study`, `Add page`, `Edit hero`, `Upload media`, `Unread messages`), site status summary, recently edited items, and latest audit log entries.
- **Split Live Preview:** Side-by-side `<iframe>` loading `/api/preview?token=...` (short-lived signed HttpOnly preview mode!) with `360px` Mobile, `768px` Tablet, and `1440px` Desktop viewport toggles. Updates live on debounced draft saves without polluting public cache.
- **Drag-and-drop page builder:** Built with `@dnd-kit/core` + `@dnd-kit/sortable` (full keyboard reordering support via Space + Arrow keys!). Add, remove (with confirmation modal), duplicate, hide/show, collapse/expand, and edit block config.
- **Autosave, States & Safety:** Debounced autosave (`2s` idle) writes `draft_blocks_json`; clear `Draft` / `Scheduled` / `Published` badges; `beforeunload` + in-app navigation unsaved-changes guard; client-side **Undo/Redo stack** (50 steps, `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`); **Version history drawer** per page/case study/theme with timestamp, author, summary & 1-click Restore.
- **Theme editor:** Visual swatches for every token + **live WCAG 2.2 contrast badge** computing exact ratios (`#59554f` on `#eeede9` → `6.32:1 Pass`; flags amber/red warning if any text/surface combo drops below `4.5:1`, or `3:1` for large text). Safe custom CSS editor with live AST sanitization preview showing stripped rules.
- **JSON Backup & Restore:** One-click export of all content/tokens/nav/settings (excluding secrets/password hashes/raw IPs) + validated Zod import preview before transactional apply.
- **Keyboard shortcuts:** `Ctrl/Cmd+S` (save draft), `Ctrl/Cmd+P` (preview toggle), `Ctrl/Cmd+Z` / `Ctrl/Cmd+Shift+Z` (undo/redo), `Escape` (close drawer/modal). Full WCAG 2.2 AA compliance (focus rings, labels, inline validation, friendly empty/error/success states, confirmation dialogs for destructive actions).

---

## 7. Security Design & OWASP Top 10:2025 Alignment

| OWASP 2025 Category | Controls Planned |
| :--- | :--- |
| **A01 Broken Access Control** *(incl. SSRF)* | Deny-by-default server auth on every `/api/admin/*` route & Server Action (`owner`/`editor` RBAC check per handler). No user-supplied server fetches (prevents SSRF); `figma_embed` & `video` validated client+server against strict HTTPS domain allowlists. |
| **A02 Security Misconfiguration** | Security headers via `next.config`: strict `Content-Security-Policy` (nonce-based scripts, locked `frame-ancestors 'none'` except admin preview `'self'`, locked `frame-src` for Figma/Turnstile), `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`. All `/admin/*` & `/api/*` emit `X-Robots-Tag: noindex, nofollow`. HTTPS only. |
| **A03 Software Supply Chain Failures** | Pin lockfile (`npm ci` in CI), minimal dependencies, `npm audit --omit=dev` gate fixing all High/Critical issues, Dependabot/Renovate alerts, no CDN scripts. |
| **A04 Cryptographic Failures** | **Argon2id** password hashing (`memoryCost: 19456`, `timeCost: 2`, `parallelism: 1`). TOTP secrets encrypted at rest (**AES-256-GCM** using `BETTER_AUTH_SECRET`). Reset tokens & session tokens hashed before DB storage. Backup codes hashed. `.env.example` committed, real `.env*` ignored. |
| **A05 Injection** | **Drizzle ORM parameterized queries** everywhere (zero raw string SQL). **Zod** validation on every body/param/query. **Rich text** sanitized server-side via `sanitize-html` strict tag/attribute/protocol allowlist. **Custom CSS** parsed & rewritten via PostCSS AST allowlist scoped to `[data-portfolio-root]`. |
| **A06 Insecure Design** | Separate draft vs. published JSON snapshots so partial edits never leak; media ref-counting prevents broken live images; contact form protected by **Cloudflare Turnstile** + honeypot + DB rate limits + message size caps. |
| **A07 Authentication Failures** | **Mandatory TOTP 2FA** (first login forces enrollment + backup codes before accessing admin). **Rate limiting + progressive lockout** (5 failed attempts → 15 min lock, Postgres-backed). Cookies: `HttpOnly`, `Secure`, `SameSite=Lax`. Short session TTL (12h idle / 7d max). **"Log out everywhere"** revokes all sessions immediately. Constant-time comparisons & generic login/reset error messages (no user enumeration). CSRF verified via Origin/Host match + SameSite + custom header check on mutations. |
| **A08 Software or Data Integrity Failures** | Strict JSON import Zod schema validation + dry-run diff preview; image uploads verified by **magic bytes (`file-type`)**, MIME allowlist, size limit (10 MB), re-encoded via `sharp` (drops EXIF/ICC/polyglot payloads), stored with random UUID keys (never user filenames, never executed). |
| **A09 Security Logging and Alerting Failures** | Append-only `audit_logs` capturing every login success/failure, 2FA event, lockout, password reset, content publish/restore, theme/CSS change, media action, backup, and message deletion (`who`, `what`, `when`, hashed IP). Alert email to `owner` on account lockout, new device login, password change, or 2FA change. |
| **A10 Mishandling of Exceptional Conditions** | Centralized error handler failing closed (never bypass auth/validation on errors), never leaking stack traces or DB errors to clients, typed error states in UI, DB transactions rolled back atomically on partial failure. |

**Backups & Restore:** Daily automated `pg_dump` via GitHub Actions (encrypted with `age`/GPG into private R2 backup bucket, 30-day retention) **plus** manual JSON export/import in `/admin/backups`. Phase 3 will run a real restore test into a disposable Postgres branch/database to prove recoverability.

---

## 8. Verification & Test Plan (Phase 3 Evidence)

1. **Unit tests (`vitest`):** Zod schemas (all 13 page blocks + 9 case-study blocks), `sanitize-html` XSS payloads, PostCSS AST CSS sanitizer (`@import`, `url(javascript:)`, escaping `[data-portfolio-root]`), WCAG contrast calculator, RBAC permission matrix, version snapshot/restore diffing, magic-byte file validator.
2. **Integration tests (`vitest` against test Postgres):** Auth + lockout, mandatory 2FA gate, CSRF rejection, RBAC (`editor` blocked from `/api/admin/theme`, `/api/admin/messages`, `/api/admin/users`, `/api/admin/backups`), contact form validation + rate limit, media usage ref-count blocking delete, scheduled query filtering, JSON export/import round-trip.
3. **Playwright E2E tests (running app):**
   - Full owner login with real TOTP code (generated in test via `otpauth`)
   - Edit hero text → autosave → live preview → Publish → verify public page updates
   - Add a new section → drag/reorder → duplicate → hide → save & verify
   - Change a theme token → verify contrast warning triggers on bad contrast → revert & restore version
   - Upload an image (required alt text check!) → confirm WebP output & public render
   - Schedule a future case study → verify hidden publicly → advance clock/publish endpoint → visible
   - Submit contact form → view in admin inbox → mark read → delete
   - **Negative tests:** wrong password × 5 → lockout; unauthenticated `/api/admin/*` → 401; `editor` touching owner route → 403; `<script>alert(1)</script>` & `<img onerror=...>` in rich text → stripped; spoofed `.php.jpg` / SVG w/ `<script>` upload → rejected; expired/revoked session ("log out everywhere") → 401; cross-origin CSRF POST → 403.
4. **Quality audits:** `@axe-core/playwright` on admin & public routes, keyboard walkthrough screenshots, responsive admin screenshots (`360px`, `768px`, `1280px`, `1440px`), and **Lighthouse** on public site (target `90+` Performance, Accessibility, Best Practices, SEO) + visual diff confirming public site matches current design pixel-for-pixel.

---

## 9. Phase 2 Build Order & File-Level Change List

Branch: **`feat/admin-panel`** (created after committing current redesign cleanly as baseline).

1. **Step 2.1 — Next.js App Router scaffold + Hosting & Config**
   - `next.config.mjs` (security headers, CSP, `images`, redirects), `tsconfig.json`, `.gitignore` hardening, `.env.example`, `package.json` (standardize on `npm`)
   - Move existing tokens & exact JSX into `src/app/globals.css`, `src/app/layout.tsx`, `src/components/public/*` (zero visual changes!)
2. **Step 2.2 — Database Schema, Migrations, Rollbacks & Seed**
   - `src/db/index.ts`, `src/db/schema.ts`, `drizzle.config.ts`
   - `drizzle/0001_init.sql` + `drizzle/rollbacks/0001_init_down.sql`
   - `src/db/seed.ts` (migrates all existing `src/data/portfolio.js` content, 17 WebP media records, tokens, nav, socials, and creates initial `owner` invite/setup script reading password from env/CLI — never hardcoded!)
3. **Step 2.3 — Auth, RBAC, Security & Sanitizers**
   - `src/lib/auth.ts` (Better Auth + Argon2id + mandatory TOTP + session revocation + reset email)
   - `src/lib/rbac.ts`, `src/lib/csrf.ts`, `src/lib/rate-limit.ts`, `src/lib/audit.ts`, `src/lib/crypto.ts`
   - `src/lib/validators/*` (Zod schemas for all blocks, theme, settings, media, messages, redirects)
   - `src/lib/sanitize-html.ts`, `src/lib/sanitize-css.ts`, `src/lib/contrast.ts`, `src/lib/media.ts` (`file-type` + `sharp` + R2 S3 client)
   - `src/lib/email.ts` (Resend/SMTP adapter), `src/middleware.ts` (`noindex` headers + `/admin` auth gate)
4. **Step 2.4 — Public & Admin API Routes**
   - `src/app/api/auth/[...all]/route.ts`
   - `src/app/api/contact/route.ts` (Turnstile + honeypot + rate limit + email notify)
   - `src/app/api/cron/publish/route.ts` (`CRON_SECRET`)
   - `src/app/api/preview/route.ts` (signed short-lived draft preview)
   - `src/app/api/admin/{dashboard,pages,case-studies,theme,settings,navigation,socials,media,messages,redirects,revisions,audit,backup,users}/route.ts` (and `[id]/route.ts`)
5. **Step 2.5 — Public Site Connected via ISR**
   - `src/lib/content.ts` (`unstable_cache` + cache tags)
   - `src/app/(public)/page.tsx`, `src/app/(public)/[slug]/page.tsx`, `src/app/(public)/work/[slug]/page.tsx`
   - `src/app/sitemap.ts`, `src/app/robots.ts`
   - `src/components/public/blocks/*` (all 13 page blocks + 9 case study blocks, defaulting to exact current design!)
6. **Step 2.6 — Admin UI (Senior UX, WCAG 2.2 AA)**
   - `src/app/admin/layout.tsx`, `login`, `setup-2fa`, `forgot-password`, `reset-password`
   - `src/app/admin/page.tsx` (Dashboard), `pages/`, `case-studies/`, `media/`, `navigation/`, `theme/`, `settings/`, `inbox/`, `audit/`, `backups/`, `security/`
   - `src/components/admin/*` (Sidebar, SplitPreview, BlockBuilder w/ `@dnd-kit`, Undo/Redo provider, VersionHistoryDrawer, ContrastBadge, RichTextEditor, MediaPicker, ConfirmDialog, Toast)
7. **Step 2.7 — Tests, CI, Backups & Docs**
   - `tests/unit/*`, `tests/integration/*`, `tests/e2e/*` (Playwright)
   - `.github/workflows/ci.yml` (typecheck, build, audit, unit/integration, E2E)
   - `.github/workflows/scheduled-publish.yml` + `.github/workflows/backup-db.yml`
   - `docs/admin-guide.md`, `docs/deployment-guide.md`, `docs/security-checklist.md`, `docs/test-report.md`

---

## 10. Essential Questions Before Phase 2 (5 Max)

Please confirm before I create `feat/admin-panel` and begin Phase 2:

1. **Hosting target:** Approve migrating `prashantdeuja.com.np` from GitHub Pages to **Vercel Hobby + Neon Postgres + Cloudflare R2** ($0/mo personal), OR do you prefer a **Docker Compose + Caddy VPS** setup?
2. **Existing local uncommitted changes:** Should I first commit the current redesigned portfolio on `master` as a clean baseline, then branch `feat/admin-panel` from it?
3. **Email provider for contact alerts & password reset:** Do you have **Resend**, **Brevo**, or **SMTP (e.g., Gmail App Password)** ready — or should I default to Resend with a console/mock dev fallback?
4. **Spam protection:** Are you comfortable creating a free **Cloudflare Turnstile** site key for the contact form (or prefer honeypot + DB rate limit only until keys are added)?
5. **Editor role scope:** Confirm whether `editor` accounts should be allowed to **publish** directly or **save drafts only** (`owner` publishes). *(Default assumed: `editor` edits drafts + publishes pages/case studies, but cannot touch theme/CSS, inbox, users, backups, or redirects.)*
