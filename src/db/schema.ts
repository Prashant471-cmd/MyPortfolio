import {
  boolean,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").$type<"owner" | "editor">().notNull().default("editor"),
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  mustEnroll2fa: boolean("must_enroll_2fa").notNull().default(true),
  failedLoginCount: integer("failed_login_count").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  twoFactorVerified: boolean("two_factor_verified").notNull().default(false),
  csrfToken: text("csrf_token").notNull(),
  ipHash: text("ip_hash").notNull().default(""),
  userAgent: text("user_agent").notNull().default(""),
  lastActiveAt: timestamp("last_active_at", { withTimezone: true }).notNull().defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  revokedAt: timestamp("revoked_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const twoFactor = pgTable("two_factor", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  secretEncrypted: text("secret_encrypted").notNull(),
  backupCodesHashed: jsonb("backup_codes_hashed").$type<string[]>().notNull().default([]),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const passwordResetTokens = pgTable("password_reset_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  actorUserId: uuid("actor_user_id").references(() => users.id, { onDelete: "set null" }),
  actorEmail: text("actor_email").notNull().default(""),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull().default(""),
  entityId: text("entity_id").notNull().default(""),
  summary: text("summary").notNull(),
  diffJson: jsonb("diff_json").$type<Record<string, unknown> | null>(),
  ipHash: text("ip_hash").notNull().default(""),
  userAgent: text("user_agent").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull().default(0),
  windowEndsAt: timestamp("window_ends_at", { withTimezone: true }).notNull(),
});

export interface MediaVariant {
  format: "webp" | "avif";
  width: number;
  url: string;
  key: string;
  bytes: number;
}

export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  storageKeyBase: text("storage_key_base").notNull().unique(),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  bytes: integer("bytes").notNull(),
  width: integer("width").notNull().default(0),
  height: integer("height").notNull().default(0),
  publicUrl: text("public_url").notNull(),
  variantsJson: jsonb("variants_json").$type<MediaVariant[]>().notNull().default([]),
  altText: text("alt_text").notNull(),
  tagsJson: jsonb("tags_json").$type<string[]>().notNull().default([]),
  uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const mediaUsages = pgTable(
  "media_usages",
  {
    mediaId: uuid("media_id")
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

export const siteSettings = pgTable("site_settings", {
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
  availabilityEnabled: boolean("availability_enabled").notNull().default(true),
  faviconUrl: text("favicon_url").notNull().default("/favicon.svg"),
  defaultOgImageUrl: text("default_og_image_url").notNull().default("/og-image.png"),
  canonicalUrl: text("canonical_url").notNull().default("https://prashantdeuja.com.np/"),
  language: text("language").notNull().default("en"),
  analyticsId: text("analytics_id").notNull().default(""),
  robotsTxt: text("robots_txt")
    .notNull()
    .default("User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/\n"),
  copyrightText: text("copyright_text").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const themeTokens = pgTable("theme_tokens", {
  id: integer("id").primaryKey(),
  colorsJson: jsonb("colors_json").$type<Record<string, string>>().notNull(),
  fontsJson: jsonb("fonts_json").$type<{ display: string; sans: string }>().notNull(),
  typeScaleJson: jsonb("type_scale_json").$type<Record<string, string>>().notNull(),
  spacingJson: jsonb("spacing_json").$type<Record<string, string>>().notNull(),
  radiiJson: jsonb("radii_json").$type<Record<string, string>>().notNull(),
  shadowsJson: jsonb("shadows_json").$type<Record<string, string>>().notNull(),
  containerMax: text("container_max").notNull().default("1280px"),
  customCssRaw: text("custom_css_raw").notNull().default(""),
  customCssSanitized: text("custom_css_sanitized").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const navigationItems = pgTable("navigation_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  location: text("location").$type<"header" | "footer">().notNull(),
  label: text("label").notNull(),
  href: text("href").notNull(),
  iconName: text("icon_name").notNull().default(""),
  isCta: boolean("is_cta").notNull().default(false),
  showCountFrom: text("show_count_from").$type<"work" | "process" | null>(),
  openNewTab: boolean("open_new_tab").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  visible: boolean("visible").notNull().default(true),
});

export const socialLinks = pgTable("social_links", {
  id: uuid("id").defaultRandom().primaryKey(),
  label: text("label").notNull(),
  href: text("href").notNull(),
  iconName: text("icon_name").notNull(),
  placement: text("placement").$type<"hero" | "footer" | "both">().notNull().default("both"),
  sortOrder: integer("sort_order").notNull().default(0),
  visible: boolean("visible").notNull().default(true),
});

export const pages = pgTable("pages", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  status: text("status").$type<"draft" | "scheduled" | "published">().notNull().default("draft"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  scheduledFor: timestamp("scheduled_for", { withTimezone: true }),
  draftBlocksJson: jsonb("draft_blocks_json").$type<unknown[]>().notNull().default([]),
  publishedBlocksJson: jsonb("published_blocks_json").$type<unknown[]>().notNull().default([]),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  seoOgImageUrl: text("seo_og_image_url").notNull().default(""),
  seoCanonical: text("seo_canonical").notNull().default(""),
  seoNoindex: boolean("seo_noindex").notNull().default(false),
  isHome: boolean("is_home").notNull().default(false),
  updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export interface CardImageItem {
  url: string;
  alt: string;
  width?: number;
  height?: number;
}

export const caseStudies = pgTable("case_studies", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  year: text("year").notNull().default(""),
  role: text("role").notNull().default(""),
  timeline: text("timeline").notNull().default(""),
  toolsJson: jsonb("tools_json").$type<string[]>().notNull().default([]),
  cardLayout: text("card_layout")
    .$type<"desktop" | "dual-web" | "dual-phone">()
    .notNull()
    .default("desktop"),
  cardImagesJson: jsonb("card_images_json").$type<CardImageItem[]>().notNull().default([]),
  overview: text("overview").notNull().default(""),
  outcomeSummary: text("outcome_summary").notNull().default(""),
  outcomeIsPlaceholder: boolean("outcome_is_placeholder").notNull().default(false),
  liveUrl: text("live_url"),
  repoUrl: text("repo_url"),
  figmaUrl: text("figma_url"),
  status: text("status").$type<"draft" | "scheduled" | "published">().notNull().default("draft"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  scheduledFor: timestamp("scheduled_for", { withTimezone: true }),
  sortOrder: integer("sort_order").notNull().default(0),
  featured: boolean("featured").notNull().default(true),
  draftBlocksJson: jsonb("draft_blocks_json").$type<unknown[]>().notNull().default([]),
  publishedBlocksJson: jsonb("published_blocks_json").$type<unknown[]>().notNull().default([]),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  seoOgImageUrl: text("seo_og_image_url").notNull().default(""),
  seoCanonical: text("seo_canonical").notNull().default(""),
  updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const revisions = pgTable("revisions", {
  id: uuid("id").defaultRandom().primaryKey(),
  entityType: text("entity_type")
    .$type<"page" | "case_study" | "theme" | "settings">()
    .notNull(),
  entityId: text("entity_id").notNull(),
  versionNumber: integer("version_number").notNull(),
  snapshotJson: jsonb("snapshot_json").$type<Record<string, unknown>>().notNull(),
  changeNote: text("change_note").notNull().default(""),
  createdBy: uuid("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const redirects = pgTable("redirects", {
  id: uuid("id").defaultRandom().primaryKey(),
  fromPath: text("from_path").notNull().unique(),
  toPath: text("to_path").notNull(),
  statusCode: integer("status_code").$type<301 | 302>().notNull().default(301),
  enabled: boolean("enabled").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  subject: text("subject").notNull().default(""),
  body: text("body").notNull(),
  status: text("status").$type<"unread" | "read" | "archived">().notNull().default("unread"),
  spamScore: integer("spam_score").notNull().default(0),
  ipHash: text("ip_hash").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
