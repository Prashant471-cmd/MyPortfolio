import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import {
  DEFAULT_CASE_STUDIES,
  DEFAULT_HOME_BLOCKS,
  DEFAULT_MEDIA_ASSETS,
  DEFAULT_NAV_ITEMS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SOCIAL_LINKS,
  DEFAULT_THEME_TOKENS,
} from "../src/db/default-content";

const URL_FIELD_RE = /(url|src|image)$/i;

function extractReferencedUrls(value: unknown, out = new Set<string>()): Set<string> {
  if (!value) return out;
  if (typeof value === "string") {
    if (value.startsWith("/media/") || value.startsWith("/api/media/")) {
      out.add(value);
    }
    return out;
  }
  if (Array.isArray(value)) {
    for (const item of value) extractReferencedUrls(item, out);
    return out;
  }
  if (typeof value === "object") {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (URL_FIELD_RE.test(k) || typeof v === "object") {
        extractReferencedUrls(v, out);
      }
    }
  }
  return out;
}

function deterministicId(seed: string): string {
  const hex = createHash("sha256").update(seed).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

function sqlVal(v: unknown): string {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "boolean") return v ? "1" : "0";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "0";
  const str = typeof v === "string" ? v : JSON.stringify(v);
  return `'${str.replace(/'/g, "''")}'`;
}

function insertOrIgnore(table: string, row: Record<string, unknown>): string {
  const cols = Object.keys(row);
  const vals = cols.map((c) => sqlVal(row[c]));
  return `INSERT OR IGNORE INTO ${table} (${cols.join(", ")}) VALUES (${vals.join(", ")});`;
}

const now = Date.now();
const lines: string[] = [
  "-- ============================================================================",
  "-- drizzle/d1/seed.sql — Idempotent D1 content seed (NO passwords or secrets)",
  "-- Generated via: npm run db:generate-d1-seed",
  "-- ============================================================================",
  "",
];

// 1. Site settings
lines.push(
  insertOrIgnore("site_settings", {
    id: 1,
    site_name: DEFAULT_SITE_SETTINGS.siteName,
    monogram: DEFAULT_SITE_SETTINGS.monogram,
    first_name: DEFAULT_SITE_SETTINGS.firstName,
    last_name: DEFAULT_SITE_SETTINGS.lastName,
    role_title: DEFAULT_SITE_SETTINGS.roleTitle,
    value_prop: DEFAULT_SITE_SETTINGS.valueProp,
    location: DEFAULT_SITE_SETTINGS.location,
    email: DEFAULT_SITE_SETTINGS.email,
    availability_label: DEFAULT_SITE_SETTINGS.availabilityLabel,
    availability_enabled: DEFAULT_SITE_SETTINGS.availabilityEnabled,
    favicon_url: DEFAULT_SITE_SETTINGS.faviconUrl,
    default_og_image_url: DEFAULT_SITE_SETTINGS.defaultOgImageUrl,
    canonical_url: DEFAULT_SITE_SETTINGS.canonicalUrl,
    language: DEFAULT_SITE_SETTINGS.language,
    analytics_id: DEFAULT_SITE_SETTINGS.analyticsId,
    robots_txt: DEFAULT_SITE_SETTINGS.robotsTxt,
    copyright_text: DEFAULT_SITE_SETTINGS.copyrightText,
    updated_at: now,
  })
);

// 2. Theme tokens
lines.push(
  insertOrIgnore("theme_tokens", {
    id: 1,
    colors_json: DEFAULT_THEME_TOKENS.colors,
    fonts_json: DEFAULT_THEME_TOKENS.fonts,
    type_scale_json: DEFAULT_THEME_TOKENS.typeScale,
    spacing_json: DEFAULT_THEME_TOKENS.spacing,
    radii_json: DEFAULT_THEME_TOKENS.radii,
    shadows_json: DEFAULT_THEME_TOKENS.shadows,
    container_max: DEFAULT_THEME_TOKENS.containerMax,
    custom_css_raw: "",
    custom_css_sanitized: "",
    updated_at: now,
  })
);

// 3. Navigation items
for (const [idx, n] of DEFAULT_NAV_ITEMS.entries()) {
  lines.push(
    insertOrIgnore("navigation_items", {
      id: deterministicId(`nav:${n.location}:${idx}:${n.label}`),
      location: n.location,
      label: n.label,
      href: n.href,
      icon_name: n.iconName,
      is_cta: n.isCta,
      show_count_from: n.showCountFrom,
      open_new_tab: n.openNewTab,
      sort_order: n.sortOrder,
      visible: n.visible,
    })
  );
}

// 4. Social links
for (const [idx, s] of DEFAULT_SOCIAL_LINKS.entries()) {
  lines.push(
    insertOrIgnore("social_links", {
      id: deterministicId(`social:${idx}:${s.label}`),
      label: s.label,
      href: s.href,
      icon_name: s.iconName,
      placement: s.placement,
      sort_order: s.sortOrder,
      visible: s.visible,
    })
  );
}

// 5. Media assets
const mediaByUrl = new Map<string, string>();
for (const m of DEFAULT_MEDIA_ASSETS) {
  const id = deterministicId(`media:${m.key}`);
  const abs = path.resolve(process.cwd(), "public", "media", m.file);
  const bytes = existsSync(abs) ? statSync(abs).size : 0;
  const publicUrl = `/media/${m.file}`;
  mediaByUrl.set(publicUrl, id);
  lines.push(
    insertOrIgnore("media_assets", {
      id,
      storage_key_base: m.key,
      filename: m.file,
      mime_type: "image/webp",
      bytes,
      width: m.w,
      height: m.h,
      public_url: publicUrl,
      variants_json: [
        { format: "webp", width: m.w, url: publicUrl, key: `public/media/${m.file}`, bytes },
      ],
      alt_text: m.alt,
      tags_json: m.tags,
      uploaded_by: null,
      created_at: now,
      updated_at: now,
    })
  );
}

// 6. Home page + initial revision + media usages
const homeId = deterministicId("page:/");
lines.push(
  insertOrIgnore("pages", {
    id: homeId,
    slug: "/",
    title: "Home",
    status: "published",
    published_at: now,
    scheduled_for: null,
    draft_blocks_json: DEFAULT_HOME_BLOCKS,
    published_blocks_json: DEFAULT_HOME_BLOCKS,
    seo_title: DEFAULT_SITE_SETTINGS.siteName,
    seo_description:
      "Portfolio of Prashant Deuja, a Kathmandu-based BSc.IT student, UI/UX designer, and front-end developer building clear digital interfaces from Figma to React.",
    seo_og_image_url: "/og-image.png",
    seo_canonical: "https://prashantdeuja.com.np/",
    seo_noindex: false,
    is_home: true,
    updated_by: null,
    created_at: now,
    updated_at: now,
  })
);
lines.push(
  insertOrIgnore("revisions", {
    id: deterministicId("rev:page:/:1"),
    entity_type: "page",
    entity_id: homeId,
    version_number: 1,
    snapshot_json: { title: "Home", blocks: DEFAULT_HOME_BLOCKS },
    change_note: "Initial migration from static portfolio",
    created_by: null,
    created_at: now,
  })
);
for (const url of extractReferencedUrls(DEFAULT_HOME_BLOCKS)) {
  const mediaId = mediaByUrl.get(url);
  if (mediaId) {
    lines.push(
      insertOrIgnore("media_usages", {
        media_id: mediaId,
        entity_type: "page",
        entity_id: homeId,
        field_path: url.slice(0, 180),
      })
    );
  }
}

// 7. Case studies + initial revisions + media usages
for (const cs of DEFAULT_CASE_STUDIES) {
  const csId = deterministicId(`cs:${cs.slug}`);
  lines.push(
    insertOrIgnore("case_studies", {
      id: csId,
      slug: cs.slug,
      title: cs.title,
      subtitle: cs.subtitle,
      year: cs.year,
      role: cs.role,
      timeline: cs.timeline,
      tools_json: cs.tools,
      card_layout: cs.cardLayout,
      card_images_json: cs.cardImages,
      overview: cs.overview,
      outcome_summary: cs.outcomeSummary,
      outcome_is_placeholder: cs.outcomeIsPlaceholder,
      live_url: cs.liveUrl,
      repo_url: cs.repoUrl,
      figma_url: cs.figmaUrl,
      status: cs.status,
      published_at: cs.status === "published" ? now : null,
      scheduled_for: null,
      sort_order: cs.sortOrder,
      featured: cs.featured,
      draft_blocks_json: cs.blocks,
      published_blocks_json: cs.status === "published" ? cs.blocks : [],
      seo_title: `${cs.title} — Prashant Deuja`,
      seo_description: cs.overview,
      seo_og_image_url: "",
      seo_canonical: "",
      updated_by: null,
      created_at: now,
      updated_at: now,
    })
  );
  lines.push(
    insertOrIgnore("revisions", {
      id: deterministicId(`rev:cs:${cs.slug}:1`),
      entity_type: "case_study",
      entity_id: csId,
      version_number: 1,
      snapshot_json: { title: cs.title, status: cs.status, blocks: cs.blocks },
      change_note: "Initial migration from portfolio & resume",
      created_by: null,
      created_at: now,
    })
  );
  for (const url of extractReferencedUrls({ cardImages: cs.cardImages, blocks: cs.blocks })) {
    const mediaId = mediaByUrl.get(url);
    if (mediaId) {
      lines.push(
        insertOrIgnore("media_usages", {
          media_id: mediaId,
          entity_type: "case_study",
          entity_id: csId,
          field_path: url.slice(0, 180),
        })
      );
    }
  }
}

const outPath = path.resolve(process.cwd(), "drizzle", "d1", "seed.sql");
mkdirSync(path.dirname(outPath), { recursive: true });
writeFileSync(outPath, `${lines.join("\n")}\n`, "utf8");
console.log(`[db:generate-d1-seed] Wrote ${lines.length} lines to ${path.relative(process.cwd(), outPath)}`);
