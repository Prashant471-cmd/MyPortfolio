# Deployment Guide & Environment Variables (Cloudflare Workers + vinext)

> **Live hosting architecture:** Prashant Deuja's portfolio + Soft-UI Admin Panel runs natively inside Cloudflare Workers using **vinext** (`@cloudflare/vite-plugin@2`, `cf` CLI), **Cloudflare D1** (`portfolio-db`), **Workers KV** (`VINEXT_KV_CACHE` for ISR/data cache + `MEDIA_KV` for uploaded images), and a **15-minute Workers Cron Trigger** (`worker/index.ts`).  
> **Zero external signup or payment card required** — everything runs on the Cloudflare Workers Free plan.

## Provisioned Cloudflare Resources
| Resource | Name / ID | Purpose |
| :--- | :--- | :--- |
| **Worker** | `prashant-portfolio` | SSR + RSC public site, `/admin/*` Studio, `/api/*`, `scheduled()` cron |
| **D1 Database** | `portfolio-db` (`4f8f4ddf-0e6e-431f-bba0-a0a1fd0b4b79`) | All 17 CMS, auth, session, audit, media-usage, and inbox tables |
| **KV (`VINEXT_KV_CACHE`)** | `portfolio-vinext-cache` (`d5ff47e2a4af47dba12c50be4ee5aa12`) | `vinext` data cache supporting `unstable_cache` & `revalidateTag` |
| **KV (`MEDIA_KV`)** | `portfolio-media` (`7b2905a562314c1dad9879cf5c3ed101`) | Uploaded admin media (client-side WebP compressed, served at `/api/media/*`) |
| **Cron Trigger** | `*/15 * * * *` | Publishes due `scheduled` pages and case studies |

*(Optional later upgrade: if you enable Cloudflare R2 in the Dashboard, media uploads can be moved from `MEDIA_KV` to R2 and caching can move to `response-store`.)*

## Deployment Steps
1. **Apply D1 schema & content seed (idempotent — safe to re-run):**
   - Schema: [drizzle/d1/0001_init.sql](file:///c:/Users/Acer/Desktop/PrashantProtfolio/drizzle/d1/0001_init.sql)
   - Seed: [drizzle/d1/seed.sql](file:///c:/Users/Acer/Desktop/PrashantProtfolio/drizzle/d1/seed.sql) (generated via `npm run db:generate-d1-seed`)
2. **Create Worker secrets** (3 distinct 32+ byte random values; never commit them):
   ```bash
   npx wrangler secret put BETTER_AUTH_SECRET --name prashant-portfolio
   npx wrangler secret put PREVIEW_SECRET --name prashant-portfolio
   npx wrangler secret put CRON_SECRET --name prashant-portfolio
   # Optional:
   npx wrangler secret put RESEND_API_KEY --name prashant-portfolio
   npx wrangler secret put TURNSTILE_SECRET_KEY --name prashant-portfolio
   ```
   *(Or pass `--secrets-file <path>` to `npx cf deploy` — see `cf-cli` docs.)*
3. **Create your owner account securely (never commit password):**
   ```powershell
   $env:OWNER_EMAIL="deujaprashant21@gmail.com"
   $env:OWNER_NAME="Prashant Deuja"
   $env:OWNER_PASSWORD="<strong-12+-char-password>"
   npm run db:create-owner
   Remove-Item Env:OWNER_PASSWORD
   ```
   Apply the generated `.local-data/create-owner.sql` in **Cloudflare Dashboard → D1 → `portfolio-db` → Console** (or `npx cf d1 raw`), then delete `.local-data/create-owner.sql`.
4. **Build & deploy:**
   ```bash
   npm run deploy:vinext
   ```
5. **Verify on `*.workers.dev` before DNS cutover:**
   - `/` returns `HTTP 200` with portfolio content
   - `/work/attendance-system` returns `HTTP 200`
   - `/admin/login` returns `HTTP 200` with `X-Robots-Tag: noindex, nofollow, noarchive`
   - `/api/admin/pages` returns `HTTP 401`
   - Log in at `/admin/login` and complete **mandatory TOTP 2FA enrollment**
6. **Custom domain cutover (`prashantdeuja.com.np`):**
   - Attach `www.prashantdeuja.com.np` and `prashantdeuja.com.np` as **Workers Custom Domains** (replaces ONLY the 4 GitHub Pages `A` records on `www` and apex `CNAME`).
   - **DO NOT touch** Vercel subdomains (`attendancesystem`, `melo`, `skillswap`) or email TXT records (`_dmarc`, `*._domainkey`).
   - Disable the legacy GitHub Pages workflow (`.github/workflows/deploy.yml`) after cutover succeeds.

## Environment Variables & Secrets Reference
| Name | Kind | Required | Purpose |
| :--- | :--- | :---: | :--- |
| `DB` | D1 Binding | Yes | `portfolio-db` SQLite database |
| `VINEXT_KV_CACHE` | KV Binding | Yes | `vinext` KV data cache |
| `MEDIA_KV` | KV Binding | Yes | Uploaded admin images |
| `ASSETS` | Assets Binding | Yes | Static assets (`public/media/*`, `_next/static/*`) |
| `NEXT_PUBLIC_SITE_URL` | Text var | Yes | `https://prashantdeuja.com.np` (enables HSTS, `Secure` cookies, `upgrade-insecure-requests`) |
| `EMAIL_FROM` | Text var | Optional | Verified sender address |
| `CONTACT_NOTIFY_TO` | Text var | Optional | Contact alert recipient |
| `BETTER_AUTH_SECRET` | Secret | Yes | 32+ bytes — AES-256-GCM TOTP encryption & IP hashing |
| `PREVIEW_SECRET` | Secret | Yes | 32+ bytes — HMAC-SHA256 5-min draft preview tokens |
| `CRON_SECRET` | Secret | Yes | 32+ bytes — Bearer secret for `POST /api/cron/publish` |
| `RESEND_API_KEY` | Secret | Optional | Contact alerts & password reset emails |
| `TURNSTILE_SECRET_KEY` | Secret | Optional | Cloudflare Turnstile server verification |

## Rollback & Restore Procedure
- **Schema rollback:** [drizzle/d1/rollbacks/0001_init_down.sql](file:///c:/Users/Acer/Desktop/PrashantProtfolio/drizzle/d1/rollbacks/0001_init_down.sql) (export a JSON backup first!).
- **Content restore:** `/admin/audit` → **Import JSON** (validated via `backupPayloadSchema`, applied atomically via `db.batch()`).
- **Worker rollback:** `npx cf workers versions list` / Cloudflare Dashboard → Workers → Deployments → Rollback (note: D1 data is separate from Worker code versions).
