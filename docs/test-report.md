# Verification & Test Report — `feat/admin-panel`

> Executed locally on Windows (`Node v22.21.1`, `npm 10.9.4`, PostgreSQL via embedded `PGlite`) on `2026-12-22`.

## 1. Automated Test Results (`npx vitest run`)

**Summary:** `2 / 2` test files passed — **`27 / 27` tests passed** in `4.16s`.

### Unit Tests (`tests/unit/security.test.ts` — 15/15 passed)
- AES-256-GCM TOTP secret encryption/decryption round-trip
- Backup code generation & normalized SHA-256 hashing + timing-safe comparison
- Rich text XSS stripping (`<script>`, `<img onerror>`, `javascript:` links; `rel="noopener noreferrer"` enforced)
- Contact message plain-text HTML stripping
- PostCSS AST custom CSS sanitizer (`@import`, `html`, `position`, `url()`, `!important` stripped; safe rules scoped to `[data-portfolio-root]`; oversized stylesheet rejected; `</style>` breakout & `sourceMappingURL` stripped)
- Upload signature validator (rejects spoofed PHP, SVG+script, empty buffer; accepts real PNG magic bytes)
- URL allowlists (`safeHrefSchema`, `figmaEmbedUrlSchema`, `videoUrlSchema`)
- All 13 page block schemas validated against `DEFAULT_HOME_BLOCKS`; case study metrics block validated
- WCAG 2.2 AA contrast calculator (default palette passes `>= 4.5:1`; `#1D1D1F` on `#F5F5F7` = `15.46:1`; `#AAAAAA` on `#F5F5F7` < `3:1`)
- RBAC matrix (`owner` vs `editor`)

### Integration Tests (`tests/integration/api.test.ts` — 12/12 passed against real PostgreSQL SQL)
- Seed migration accuracy (`1` home page, `4` published case studies, `3` resume drafts, `17` media assets)
- Unauthenticated `/api/admin/pages` → **`HTTP 401`**
- Wrong password × 5 → **Account lockout (`HTTP 423`)**
- Mandatory 2FA gate (pending-2FA session blocked with **`HTTP 403`**; real `OTPAuth` TOTP enrollment returns `8` backup codes and unlocks access)
- CSRF protection (cross-origin `POST`/`PUT` → **`HTTP 403`**; missing `x-csrf-token` → **`HTTP 403`**)
- RBAC (`editor` allowed on `/api/admin/pages`, blocked **`HTTP 403`** on `/api/admin/messages` & `PUT /api/admin/theme`)
- XSS payload stripped on `PATCH /api/admin/pages/[id]` publish + **Version history restore (`v1`)**
- Media usage reference guard blocks deleting `seed-portrait-hero` (**`HTTP 409`**) — *caught and fixed a real bug where restoring a revision had skipped `syncMediaUsages()`!*
- Contact form submission persists & sends alert email; honeypot silently drops bot without emailing
- Scheduled publish cron rejects unauthenticated request (**`HTTP 401`**) and publishes due scheduled case study (**`HTTP 200`**)
- `"Log out everywhere"` revokes **both** active sessions immediately (subsequent requests → **`HTTP 401`**)
- Rollback script `drizzle/rollbacks/0001_init_down.sql` executes cleanly

## 2. Production Build (`npm run build`)

- **Result:** Passed (`44/44` static pages generated, zero errors, zero warnings).
- **Public `/` First Load JS:** `113 kB` (route JS `599 B`), ISR `s-maxage=300, stale-while-revalidate`.
- **All 14 `/admin/*` & 28 `/api/*` routes:** Built cleanly.

## 3. Live HTTP Security Header Verification (`next start`)

| Route | Status | Verified Headers |
| :--- | :---: | :--- |
| `/` | `200` | `CSP`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: SAMEORIGIN`, `s-maxage=300` |
| `/admin/login` | `200` | Same security headers + `X-Robots-Tag: noindex, nofollow, noarchive` + `Cache-Control: no-store, max-age=0` |
| `/work/attendance-system` | `200` | Same security headers (served from seeded PostgreSQL!) |
| `/api/admin/pages` | `401` | `X-Robots-Tag: noindex, nofollow, noarchive` |

*(During live testing we caught and fixed two real issues: (1) `upgrade-insecure-requests` was gated on `isHttpsSite` so plain-HTTP local `next start` loads cleanly while HTTPS production stays locked down; (2) rebuilt `.next` cache after seeding `.local-data/pg` so `/work/attendance-system` returns `200` instead of a cached empty `[]`.)*

## 4. Visual Verification (Headless Chrome Screenshots)
- `next-public-home-1440.png` — Public Home matches the `#F5F5F7 / #1D1D1F / #AAAAAA / #007AFF` baseline pixel-for-pixel.
- `next-public-work-1280.png` — `Attendance System` case study renders cleanly from Postgres.
- `next-admin-login-1280.png` & `next-admin-forgot-1280.png` — Sculpted Soft-UI / Neumorphic admin styling verified with strong WCAG contrast.

## 5. Honest Deferred Checks (Run After Staging Deploy / Key Setup)
- Full **Playwright browser E2E suite** (interactive drag-and-drop, authenticated `/admin/*` screens, upload flow, axe-core automated scan) — API/auth logic is covered by Vitest integration tests; add Playwright against a running staging server with seeded credentials.
- **Lighthouse 90+** audit against the deployed HTTPS URL (`prashantdeuja.com.np` on Vercel/VPS with R2 CDN).
- Real **Resend email delivery**, **Cloudflare Turnstile** token verification, and **PostgreSQL restore drill** from an encrypted daily `pg_dump` artifact.
