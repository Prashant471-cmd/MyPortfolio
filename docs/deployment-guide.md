# Deployment Guide & Environment Variables

> **Hosting reminder:** GitHub Pages is static-only and **cannot** run this admin panel. Move `prashantdeuja.com.np` DNS to **Vercel** (recommended $0/mo personal tier) or a **single VPS running Docker Compose + Caddy**.

## Option A — Vercel + Neon Postgres + Cloudflare R2 ($0/mo Personal)

1. **Create Neon Postgres database** (PostgreSQL 16/17, free 1 GB tier). Copy the pooled connection string (`DATABASE_URL`).
2. **Create Cloudflare R2 bucket** (free 10 GB, zero egress):
   - Bucket name: `portfolio-media`
   - Connect custom domain `media.prashantdeuja.com.np` (public read).
   - Create an R2 API token with **Object Read & Write** scoped to `portfolio-media` only.
3. **Create Resend API key** (optional for email alerts & password resets) and verify your sender domain (`prashantdeuja.com.np`).
4. **Create Cloudflare Turnstile widget** (optional; honeypot + DB rate limit stay active even without keys).
5. **Deploy to Vercel:**
   - Import this GitHub repo (`feat/admin-panel` merged into `main`/`master`).
   - Add every environment variable from the table below in **Vercel Project Settings → Environment Variables**.
   - Run database migration and seed **once** from a secure local terminal pointing at your production `DATABASE_URL`:
     ```bash
     npm run db:migrate
     npm run db:seed
     ```
   - Immediately **unset `OWNER_PASSWORD`** from your local shell after seeding, log in at `https://prashantdeuja.com.np/admin/login`, and complete **mandatory 2FA setup**.
6. **Point DNS (`prashantdeuja.com.np`):**
   - Replace the old GitHub Pages `A`/`CNAME` records with Vercel's records (`A @ → 76.76.21.21`, `CNAME www → cname.vercel-dns.com`, `CNAME media → R2 custom domain`).
   - Disable the old `.github/workflows/deploy.yml` GitHub Pages deploy once cut over.
7. **Enable scheduled publishing & daily backups:**
   - Add GitHub Actions secrets: `SITE_URL`, `CRON_SECRET`, `DATABASE_URL`, `BACKUP_BUCKET_*`.
   - Workflows `.github/workflows/scheduled-publish.yml` (every 15 min) and `.github/workflows/backup-db.yml` (daily encrypted `pg_dump`) run automatically.

## Option B — Single VPS (Docker Compose + Caddy)

Run `docker compose up -d --build` behind Caddy (automatic Let's Encrypt HTTPS). See `Dockerfile` and `docker-compose.yml` in the repo root.

## Environment Variables Reference

| Variable | Required | Purpose |
| :--- | :---: | :--- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical origin (`https://prashantdeuja.com.np`) |
| `NODE_ENV` | Yes | `production` (enables `Secure` cookies, HSTS, strict CSP) |
| `DATABASE_URL` | Yes | PostgreSQL URL (`pglite://.local-data/pg` for zero-config local dev) |
| `BETTER_AUTH_SECRET` | Yes | 32+ random bytes (`openssl rand -base64 32`) — signs & encrypts TOTP secrets |
| `PREVIEW_SECRET` | Yes | Distinct 32+ random bytes for 5-min draft preview tokens |
| `CRON_SECRET` | Yes | Distinct 32+ random bytes protecting `POST /api/cron/publish` |
| `OWNER_EMAIL` | Seed only | Initial owner email for `npm run db:seed` |
| `OWNER_NAME` | Seed only | Initial owner display name |
| `OWNER_PASSWORD` | Seed only | Strong 12+ char password (remove after seeding!) |
| `R2_ACCOUNT_ID` | Prod | Cloudflare account ID |
| `R2_ACCESS_KEY_ID` | Prod | R2 scoped access key |
| `R2_SECRET_ACCESS_KEY` | Prod | R2 scoped secret key |
| `R2_BUCKET` | Prod | R2 bucket name (`portfolio-media`) |
| `R2_PUBLIC_URL` | Prod | Public CDN origin (`https://media.prashantdeuja.com.np`) |
| `RESEND_API_KEY` | Optional | Resend API key for contact alerts & password resets |
| `EMAIL_FROM` | Optional | Verified sender address |
| `CONTACT_NOTIFY_TO` | Optional | Inbox email receiving contact alerts |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Optional | Cloudflare Turnstile site key |
| `TURNSTILE_SECRET_KEY` | Optional | Cloudflare Turnstile server secret |
| `NEXT_PUBLIC_ANALYTICS_ID` | Optional | Analytics measurement ID / domain |

## Rollback & Restore Procedure
- **Schema rollback:** `npm run db:rollback` executes [0001_init_down.sql](file:///c:/Users/Acer/Desktop/PrashantProtfolio/drizzle/rollbacks/0001_init_down.sql). Always take a backup first!
- **Content restore:** Upload your exported JSON backup under `/admin/audit` → **Import JSON**.
- **PostgreSQL restore:** Decrypt the daily `pg_dump` file and run `psql "$TARGET_DATABASE_URL" < backup.sql`.
