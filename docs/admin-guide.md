# Admin Studio User Guide

Welcome to **PD Studio** (`/admin`), your private, WCAG 2.2 AA tactile soft-UI CMS for `prashantdeuja.com.np`.

## 1. First Login & Mandatory 2FA
1. Go to `/admin/login` and sign in with your `OWNER_EMAIL` and `OWNER_PASSWORD` (created when you ran `npm run db:seed`).
2. On first login you are automatically routed to `/admin/setup-2fa`.
3. Scan the QR code with **Google Authenticator**, **1Password**, or **Authy** (or enter the manual base32 key).
4. Enter the 6-digit code to activate 2FA and save your **8 single-use backup codes** somewhere offline (e.g., password manager).
5. You can now access the Studio dashboard.

## 2. Edit the Home Page or Add Sections
1. Open **Pages** in the sidebar.
2. Select **Home** (`/`) or create a new page (title + `/slug`).
3. **Drag and drop** blocks using the grip handle (or press `Space` + Arrow keys for keyboard reordering).
4. Use the icons on each block card to **hide/show**, **duplicate**, or **remove** sections.
5. Add any of the **13 block types**: Hero, Case Study Grid, Skills & Process Accordion, About & Journey, Experience Timeline, Testimonials, Logos/Clients, Gallery, Rich Text, Call to Action, Contact Form, FAQ, or Custom Structured Block.
6. Changes **autosave to Draft** after 2 seconds idle. Use the side-by-side **Live Draft Preview** (`Desktop` / `Tablet` / `Mobile`) to inspect before going live.
7. Keyboard shortcuts: `Ctrl/Cmd+S` (save draft), `Ctrl/Cmd+Z` (undo), `Ctrl/Cmd+Shift+Z` (redo).
8. Click **Publish** to update the public site immediately via ISR tag revalidation.

## 3. Add or Update a Case Study
1. Open **Case Studies** and click **New** (or pick an existing project — note **DOTM**, **TMTN**, and **Restaurant Website** from your resume are pre-seeded as drafts!).
2. Fill in **Title**, **Slug**, **Role**, **Year**, **Tools** (comma separated), **Card Layout** (`desktop` / `dual-web` / `dual-phone`), **One-line outcome**, and optional **Live / GitHub / Figma** URLs.
3. Compose the case study using any of the **9 block types**: `text`, `image`, `gallery`, `video`, `quote`, `metrics`, `figma_embed`, `before_after`, `process_steps`.
4. To **schedule** publishing, pick a future date/time and click **Set**.
5. Click **Publish** when ready.

## 4. Upload Media
1. Open **Media Library**.
2. Choose a PNG, JPEG, WebP, AVIF, or GIF image (max 10 MB; SVG/HTML/PHP are rejected for security).
3. Enter **required alt text** and optional tags, then click **Upload**.
4. The server verifies magic bytes, strips EXIF/metadata, and generates responsive **WebP + AVIF** sizes (`400`, `800`, `1360` px).
5. Click **Copy URL** and paste into a page or case study block.
6. Attempting to delete an image still used on any draft/published page is safely blocked (`HTTP 409`).

## 5. Change Theme Tokens & Check Contrast
1. Open **Theme & CSS** *(Owner only)*.
2. Pick any color token swatch (e.g., `--color-accent`, `--color-canvas`, `--color-ink`), font pairing, or container max width.
3. Check the **Live WCAG 2.2 AA Contrast Audit** panel on the right — any text/surface pair below `4.5:1` is flagged automatically.
4. Optional **Scoped Custom CSS** is parsed with PostCSS AST, restricted to `[data-portfolio-root]`, stripped of unsafe constructs (`@import`, `url()`, `position`, `z-index`, `!important`), and **never loaded inside `/admin`**.
5. Click **Publish Theme**.

## 6. Restore an Old Version
1. In **Pages**, **Case Studies**, or **Theme & CSS**, click **History**.
2. Review timestamped version snapshots (`v1`, `v2`, ...).
3. Click **Restore version** — the snapshot immediately restores and publishes while saving a new revision entry so restoration itself is reversible.

## 7. Backups & Inbox
- **Audit & Backups** *(Owner only)*: Inspect every login, publish, lockout, and deletion event. Click **Export JSON** to download a secret-free full-site backup, or **Import JSON** to validate and restore transactionally.
- **Inbox** *(Owner only)*: Filter contact submissions (`All / Unread / Read / Archived`), mark read, archive, or delete.
- **Security & 2FA**: Click **Log out everywhere** to revoke every active session across all devices immediately. Owners can also create optional **Editor** accounts (editors cannot access Theme, Settings, Redirects, Inbox, Audit Log, Backups, or User Management).
