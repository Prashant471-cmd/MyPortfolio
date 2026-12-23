import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
} from "drizzle-orm/sqlite-core";

const uuidPk = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());

const nowMs = (col: string) =>
  integer(col, { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date());

const nullableMs = (col: string) => integer(col, { mode: "timestamp_ms" });

export const users = sqliteTable("users", {
  id: uuidPk(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").$type<"owner" | "editor">().notNull().default("editor"),
  twoFactorEnabled: integer("two_factor_enabled", { mode: "boolean" })
    .notNull()
    .default(false),
  mustEnroll2fa: integer("must_enroll_2fa", { mode: "boolean" })
    .notNull()
    .default(true),
  failedLoginCount: integer("failed_login_count").notNull().default(0),
  lockedUntil: nullableMs("locked_until"),
  createdAt: nowMs("created_at"),
  updatedAt: nowMs("updated_at"),
});

export const sessions = sqliteTable(
  "sessions",
  {
    id: uuidPk(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    twoFactorVerified: integer("two_factor_verified", { mode: "boolean" })
      .notNull()
      .default(false),
    csrfToken: text("csrf_token").notNull(),
    ipHash: text("ip_hash").notNull().default(""),
    userAgent: text("user_agent").notNull().default(""),
    lastActiveAt: nowMs("last_active_at"),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    revokedAt: nullableMs("revoked_at"),
    createdAt: nowMs("created_at"),
  },
  (table) => [
    index("sessions_user_id_idx").on(table.userId),
    index("sessions_expires_at_idx").on(table.expiresAt),
  ]
);

export const twoFactor = sqliteTable("two_factor", {
  id: uuidPk(),
  userId: text("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  secretEncrypted: text("secret_encrypted").notNull(),
  backupCodesHashed: text("backup_codes_hashed", { mode: "json" })
    .$type<string[]>()
    .notNull()
    .default([]),
  verifiedAt: nullableMs("verified_at"),
  createdAt: nowMs("created_at"),
  updatedAt: nowMs("updated_at"),
});

export const passwordResetTokens = sqliteTable(
  "password_reset_tokens",
  {
    id: uuidPk(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull().unique(),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    usedAt: nullableMs("used_at"),
    createdAt: nowMs("created_at"),
  },
  (table) => [index("password_reset_user_idx").on(table.userId)]
);

export const auditLogs = sqliteTable(
  "audit_logs",
  {
    id: uuidPk(),
    actorUserId: text("actor_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    actorEmail: text("actor_email").notNull().default(""),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull().default(""),
    entityId: text("entity_id").notNull().default(""),
    summary: text("summary").notNull(),
    diffJson: text("diff_json", { mode: "json" }).$type<Record<string, unknown> | null>(),
    ipHash: text("ip_hash").notNull().default(""),
    userAgent: text("user_agent").notNull().default(""),
    createdAt: nowMs("created_at"),
  },
  (table) => [
    index("audit_logs_created_at_idx").on(table.createdAt),
    index("audit_logs_action_idx").on(table.action),
  ]
);

export const rateLimits = sqliteTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  windowEndsAt: integer("window_ends_at", { mode: "timestamp_ms" }).notNull(),
});

export interface MediaVariant {
  format: "webp" | "avif" | "png" | "jpeg" | "gif";
  width: number;
  url: string;
  key: string;
  bytes: number;
}

export const mediaAssets = sqliteTable("media_assets", {
  id: uuidPk(),
  storageKeyBase: text("storage_key_base").notNull().unique(),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  bytes: integer("bytes").notNull(),
  width: integer("width").notNull().default(0),
  height: integer("height").notNull().default(0),
  publicUrl: text("public_url").notNull(),
  variantsJson: text("variants_json", { mode: "json" })
    .$type<MediaVariant[]>()
    .notNull()
    .default([]),
  altText: text("alt_text").notNull(),
  tagsJson: text("tags_json", { mode: "json" })
    .$type<string[]>()
    .notNull()
    .default([]),
  uploadedBy: text("uploaded_by").references(() => users.id, {
    onDelete: "set null",
  }),
  createdAt: nowMs("created_at"),
  updatedAt: nowMs("updated_at"),
});

export const mediaUsages = sqliteTable(
  "media_usages",
  {
    mediaId: text("media_id")
      .notNull()
      .references(() => mediaAssets.id, { onDelete: "restrict" }),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    fieldPath: text("field_path").notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.mediaId, table.entityType, table.entityId, table.fieldPath],
    }),
  ]
);

export const siteSettings = sqliteTable("site_settings", {
  id: integer("id").primaryKey(),
  siteName: text("site_name").notNull(),
  monogram: text("monogram").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  roleTitle: text("role_title").notNull(),
  valueProp: text("value_prop").notNull(),
  location: text("location").notNull(),
  email: text("email").notNull(),
  availabilityLabel: text("availability_label").notNull(),
  availabilityEnabled: integer("availability_enabled", { mode: "boolean" })
    .notNull()
    .default(true),
  faviconUrl: text("favicon_url").notNull().default("/favicon.svg"),
  defaultOgImageUrl: text("default_og_image_url").notNull().default("/og-image.png"),
  canonicalUrl: text("canonical_url").notNull().default("https://prashantdeuja.com.np/"),
  language: text("language").notNull().default("en"),
  analyticsId: text("analytics_id").notNull().default(""),
  robotsTxt: text("robots_txt")
    .notNull()
    .default("User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n"),
  copyrightText: text("copyright_text").notNull(),
  updatedAt: nowMs("updated_at"),
});

export const themeTokens = sqliteTable("theme_tokens", {
  id: integer("id").primaryKey(),
  colorsJson: text("colors_json", { mode: "json" }).$type<Record<string, string>>().notNull(),
  fontsJson: text("fonts_json", { mode: "json" })
    .$type<{ display: string; sans: string }>()
    .notNull(),
  typeScaleJson: text("type_scale_json", { mode: "json" })
    .$type<Record<string, string>>()
    .notNull(),
  spacingJson: text("spacing_json", { mode: "json" })
    .$type<Record<string, string>>()
    .notNull(),
  radiiJson: text("radii_json", { mode: "json" }).$type<Record<string, string>>().notNull(),
  shadowsJson: text("shadows_json", { mode: "json" })
    .$type<Record<string, string>>()
    .notNull(),
  containerMax: text("container_max").notNull().default("1280px"),
  customCssRaw: text("custom_css_raw").notNull().default(""),
  customCssSanitized: text("custom_css_sanitized").notNull().default(""),
  updatedAt: nowMs("updated_at"),
});

export const navigationItems = sqliteTable(
  "navigation_items",
  {
    id: uuidPk(),
    location: text("location").$type<"header" | "footer">().notNull(),
    label: text("label").notNull(),
    href: text("href").notNull(),
    iconName: text("icon_name").notNull().default(""),
    isCta: integer("is_cta", { mode: "boolean" }).notNull().default(false),
    showCountFrom: text("show_count_from").$type<"work" | "process" | null>(),
    openNewTab: integer("open_new_tab", { mode: "boolean" }).notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    visible: integer("visible", { mode: "boolean" }).notNull().default(true),
  },
  (table) => [index("navigation_order_idx").on(table.location, table.sortOrder)]
);

export const socialLinks = sqliteTable(
  "social_links",
  {
    id: uuidPk(),
    label: text("label").notNull(),
    href: text("href").notNull(),
    iconName: text("icon_name").notNull(),
    placement: text("placement")
      .$type<"hero" | "footer" | "both">()
      .notNull()
      .default("both"),
    sortOrder: integer("sort_order").notNull().default(0),
    visible: integer("visible", { mode: "boolean" }).notNull().default(true),
  },
  (table) => [index("social_links_order_idx").on(table.sortOrder)]
);

export const pages = sqliteTable("pages", {
  id: uuidPk(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  status: text("status")
    .$type<"draft" | "scheduled" | "published">()
    .notNull()
    .default("draft"),
  publishedAt: nullableMs("published_at"),
  scheduledFor: nullableMs("scheduled_for"),
  draftBlocksJson: text("draft_blocks_json", { mode: "json" })
    .$type<unknown[]>()
    .notNull()
    .default([]),
  publishedBlocksJson: text("published_blocks_json", { mode: "json" })
    .$type<unknown[]>()
    .notNull()
    .default([]),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  seoOgImageUrl: text("seo_og_image_url").notNull().default(""),
  seoCanonical: text("seo_canonical").notNull().default(""),
  seoNoindex: integer("seo_noindex", { mode: "boolean" }).notNull().default(false),
  isHome: integer("is_home", { mode: "boolean" }).notNull().default(false),
  updatedBy: text("updated_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: nowMs("created_at"),
  updatedAt: nowMs("updated_at"),
});

export interface CardImageItem {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

export const caseStudies = sqliteTable(
  "case_studies",
  {
    id: uuidPk(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    subtitle: text("subtitle").notNull().default(""),
    year: text("year").notNull().default(""),
    role: text("role").notNull().default(""),
    timeline: text("timeline").notNull().default(""),
    toolsJson: text("tools_json", { mode: "json" })
      .$type<string[]>()
      .notNull()
      .default([]),
    cardLayout: text("card_layout")
      .$type<"desktop" | "dual-web" | "dual-phone">()
      .notNull()
      .default("desktop"),
    cardImagesJson: text("card_images_json", { mode: "json" })
      .$type<CardImageItem[]>()
      .notNull()
      .default([]),
    overview: text("overview").notNull().default(""),
    outcomeSummary: text("outcome_summary").notNull().default(""),
    outcomeIsPlaceholder: integer("outcome_is_placeholder", { mode: "boolean" })
      .notNull()
      .default(false),
    liveUrl: text("live_url"),
    repoUrl: text("repo_url"),
    figmaUrl: text("figma_url"),
    status: text("status")
      .$type<"draft" | "scheduled" | "published">()
      .notNull()
      .default("draft"),
    publishedAt: nullableMs("published_at"),
    scheduledFor: nullableMs("scheduled_for"),
    sortOrder: integer("sort_order").notNull().default(0),
    featured: integer("featured", { mode: "boolean" }).notNull().default(true),
    draftBlocksJson: text("draft_blocks_json", { mode: "json" })
      .$type<unknown[]>()
      .notNull()
      .default([]),
    publishedBlocksJson: text("published_blocks_json", { mode: "json" })
      .$type<unknown[]>()
      .notNull()
      .default([]),
    seoTitle: text("seo_title").notNull().default(""),
    seoDescription: text("seo_description").notNull().default(""),
    seoOgImageUrl: text("seo_og_image_url").notNull().default(""),
    seoCanonical: text("seo_canonical").notNull().default(""),
    updatedBy: text("updated_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: nowMs("created_at"),
    updatedAt: nowMs("updated_at"),
  },
  (table) => [
    index("case_studies_order_idx").on(table.sortOrder),
    index("case_studies_status_idx").on(table.status),
  ]
);

export const revisions = sqliteTable(
  "revisions",
  {
    id: uuidPk(),
    entityType: text("entity_type")
      .$type<"page" | "case_study" | "theme" | "settings">()
      .notNull(),
    entityId: text("entity_id").notNull(),
    versionNumber: integer("version_number").notNull(),
    snapshotJson: text("snapshot_json", { mode: "json" })
      .$type<Record<string, unknown>>()
      .notNull(),
    changeNote: text("change_note").notNull().default(""),
    createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: nowMs("created_at"),
  },
  (table) => [
    index("revisions_entity_idx").on(
      table.entityType,
      table.entityId,
      table.versionNumber
    ),
  ]
);

export const redirects = sqliteTable("redirects", {
  id: uuidPk(),
  fromPath: text("from_path").notNull().unique(),
  toPath: text("to_path").notNull(),
  statusCode: integer("status_code").$type<301 | 302>().notNull().default(301),
  enabled: integer("enabled", { mode: "boolean" }).notNull().default(true),
  createdAt: nowMs("created_at"),
});

export const contactMessages = sqliteTable(
  "contact_messages",
  {
    id: uuidPk(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    subject: text("subject").notNull().default(""),
    body: text("body").notNull(),
    status: text("status")
      .$type<"unread" | "read" | "archived">()
      .notNull()
      .default("unread"),
    spamScore: integer("spam_score").notNull().default(0),
    ipHash: text("ip_hash").notNull().default(""),
    createdAt: nowMs("created_at"),
  },
  (table) => [index("contact_messages_created_idx").on(table.createdAt)]
);
