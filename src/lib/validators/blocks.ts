import { z } from "zod";

// Safe URL validator — blocks javascript:, vbscript:, data: schemes
export const safeHrefSchema = z
  .string()
  .trim()
  .min(1, "Link URL is required")
  .max(2048)
  .refine(
    (val) => {
      if (val.startsWith("/") || val.startsWith("#")) return true;
      try {
        const u = new URL(val);
        return u.protocol === "https:" || u.protocol === "http:" || u.protocol === "mailto:";
      } catch {
        return false;
      }
    },
    { message: "URL must use https://, http://, mailto:, or a relative path" }
  );

export const optionalSafeUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .nullable()
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return true;
      try {
        const u = new URL(val);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "URL must use https://, http://, or a relative path" }
  );

export const figmaEmbedUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (val) => {
      try {
        const u = new URL(val);
        return (
          u.protocol === "https:" &&
          (u.hostname === "www.figma.com" || u.hostname === "embed.figma.com")
        );
      } catch {
        return false;
      }
    },
    { message: "Figma embed must be an https://www.figma.com or embed.figma.com URL" }
  );

export const videoUrlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (val) => {
      if (val.startsWith("/media/") || val.startsWith("/api/media/")) return true;
      try {
        const u = new URL(val);
        return (
          u.protocol === "https:" &&
          (u.hostname === "www.youtube-nocookie.com" ||
            u.hostname === "www.youtube.com" ||
            u.hostname === "player.vimeo.com" ||
            u.hostname.endsWith(".prashantdeuja.com.np"))
        );
      } catch {
        return false;
      }
    },
    { message: "Video must be from YouTube, Vimeo, or your media library" }
  );

export const iconNameSchema = z.enum([
  "",
  "message-square",
  "layout-grid",
  "book-open",
  "plus",
  "send",
  "mail",
  "linkedin",
  "github",
  "external-link",
  "code",
  "sparkles",
  "layers",
  "briefcase",
  "file-text",
  "globe",
]);

export const slugSchema = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^(\/|[a-z0-9][a-z0-9-/]*)$/, "Slug must contain lowercase letters, numbers, and hyphens only");

export const blockConfigSchema = z.object({
  id: z.string().min(1).max(80),
  visible: z.boolean().default(true),
  variant: z.enum(["default", "centered", "split", "compact"]).default("default"),
  background: z.enum(["canvas", "surface", "subtle", "ink"]).default("canvas"),
  spacingTop: z.enum(["none", "sm", "md", "lg"]).default("md"),
  spacingBottom: z.enum(["none", "sm", "md", "lg"]).default("md"),
  revealEnabled: z.boolean().default(true),
  revealDurationMs: z.number().int().min(200).max(1200).default(600),
  revealStyle: z.enum(["fade-up", "fade", "none"]).default("fade-up"),
});

// 13 Page Builder Block Types
export const heroBlockSchema = blockConfigSchema.extend({
  type: z.literal("hero"),
  data: z.object({
    firstName: z.string().min(1).max(40),
    lastName: z.string().min(1).max(40),
    role: z.string().min(1).max(120),
    valueProp: z.string().min(1).max(240),
    ctaLabel: z.string().min(1).max(40),
    ctaHref: safeHrefSchema,
    ctaIcon: iconNameSchema.default("layout-grid"),
    portraitUrl: z.string().min(1).max(500),
    portraitSmUrl: z.string().max(500).default(""),
    portraitAlt: z.string().min(1).max(240),
  }),
});

export const caseStudyGridBlockSchema = blockConfigSchema.extend({
  type: z.literal("case_study_grid"),
  data: z.object({
    heading: z.string().min(1).max(120),
    subtitle: z.string().max(260).default(""),
    showCount: z.boolean().default(true),
    onlyFeatured: z.boolean().default(true),
  }),
});

export const skillsBlockSchema = blockConfigSchema.extend({
  type: z.literal("skills"),
  data: z.object({
    heading: z.string().min(1).max(120),
    subtitle: z.string().max(260).default(""),
    items: z
      .array(
        z.object({
          id: z.string().min(1),
          title: z.string().min(1).max(80),
          summary: z.string().min(1).max(280),
          details: z.array(z.string().max(160)).max(8),
          tools: z.string().max(180),
          previewKind: z.enum(["phones", "web", "desktop"]).default("phones"),
          previewPrimaryUrl: z.string().max(500),
          previewSecondaryUrl: z.string().max(500).default(""),
          previewAlt: z.string().max(240).default("Project interface preview"),
        })
      )
      .max(10),
  }),
});

export const aboutBlockSchema = blockConfigSchema.extend({
  type: z.literal("about"),
  data: z.object({
    heading: z.string().min(1).max(120),
    lead: z.string().max(240).default(""),
    paragraphs: z.array(z.string().min(1).max(1000)).max(8),
    resumeLabel: z.string().max(120).default(""),
    resumeUrl: optionalSafeUrlSchema,
    skillsTitle: z.string().max(80).default("Core focus areas"),
    skills: z.array(z.string().max(60)).max(24),
    timeline: z
      .array(
        z.object({
          date: z.string().max(40),
          title: z.string().min(1).max(120),
          org: z.string().max(160),
          note: z.string().max(320).default(""),
        })
      )
      .max(12),
    certificationsTitle: z.string().max(80).default("Certifications & achievements"),
    certifications: z
      .array(
        z.object({
          title: z.string().min(1).max(120),
          issuer: z.string().max(160),
        })
      )
      .max(12),
    stackGroups: z
      .array(
        z.object({
          label: z.string().min(1).max(40),
          items: z.string().max(200),
        })
      )
      .max(6),
  }),
});

export const experienceTimelineBlockSchema = blockConfigSchema.extend({
  type: z.literal("experience_timeline"),
  data: z.object({
    heading: z.string().min(1).max(120),
    subtitle: z.string().max(240).default(""),
    items: z
      .array(
        z.object({
          date: z.string().max(40),
          title: z.string().min(1).max(120),
          org: z.string().max(160),
          note: z.string().max(400).default(""),
        })
      )
      .max(20),
  }),
});

export const testimonialsBlockSchema = blockConfigSchema.extend({
  type: z.literal("testimonials"),
  data: z.object({
    heading: z.string().min(1).max(120),
    items: z
      .array(
        z.object({
          quote: z.string().min(1).max(500),
          author: z.string().min(1).max(100),
          role: z.string().max(120).default(""),
        })
      )
      .max(12),
  }),
});

export const logosClientsBlockSchema = blockConfigSchema.extend({
  type: z.literal("logos_clients"),
  data: z.object({
    heading: z.string().min(1).max(120),
    items: z
      .array(
        z.object({
          name: z.string().min(1).max(80),
          logoUrl: z.string().max(500).default(""),
          href: optionalSafeUrlSchema,
        })
      )
      .max(20),
  }),
});

export const galleryBlockSchema = blockConfigSchema.extend({
  type: z.literal("gallery"),
  data: z.object({
    heading: z.string().max(120).default(""),
    autoplay: z.boolean().default(true),
    intervalMs: z.number().int().min(1000).max(12000).default(2000),
    transition: z.enum(["fade", "slide"]).default("fade"),
    images: z
      .array(
        z.object({
          url: z.string().min(1).max(500),
          alt: z.string().min(1).max(240),
          caption: z.string().max(240).default(""),
        })
      )
      .max(24),
  }),
});

export const richTextBlockSchema = blockConfigSchema.extend({
  type: z.literal("rich_text"),
  data: z.object({
    heading: z.string().max(140).default(""),
    html: z.string().max(20000),
  }),
});

export const ctaBlockSchema = blockConfigSchema.extend({
  type: z.literal("cta"),
  data: z.object({
    showAvailability: z.boolean().default(true),
    heading: z.string().min(1).max(120),
    body: z.string().max(320).default(""),
    primaryLabel: z.string().min(1).max(40),
    primaryHref: safeHrefSchema,
    primaryIcon: iconNameSchema.default("send"),
    showCopyEmail: z.boolean().default(true),
  }),
});

export const contactFormBlockSchema = blockConfigSchema.extend({
  type: z.literal("contact_form"),
  data: z.object({
    heading: z.string().min(1).max(120),
    subtitle: z.string().max(300).default(""),
    submitLabel: z.string().min(1).max(40).default("Send message"),
  }),
});

export const faqBlockSchema = blockConfigSchema.extend({
  type: z.literal("faq"),
  data: z.object({
    heading: z.string().min(1).max(120),
    items: z
      .array(
        z.object({
          question: z.string().min(1).max(200),
          answer: z.string().min(1).max(1000),
        })
      )
      .max(20),
  }),
});

// Safe structured custom block — NO arbitrary HTML or JS injection
export const customBlockSchema = blockConfigSchema.extend({
  type: z.literal("custom_block"),
  data: z.object({
    badge: z.string().max(60).default(""),
    heading: z.string().min(1).max(140),
    bodyHtml: z.string().max(10000).default(""),
    imageUrl: z.string().max(500).default(""),
    imageAlt: z.string().max(240).default(""),
    ctaLabel: z.string().max(40).default(""),
    ctaHref: optionalSafeUrlSchema,
  }),
});

export const pageBlockSchema = z.discriminatedUnion("type", [
  heroBlockSchema,
  aboutBlockSchema,
  skillsBlockSchema,
  experienceTimelineBlockSchema,
  caseStudyGridBlockSchema,
  testimonialsBlockSchema,
  logosClientsBlockSchema,
  galleryBlockSchema,
  richTextBlockSchema,
  ctaBlockSchema,
  contactFormBlockSchema,
  faqBlockSchema,
  customBlockSchema,
]);

export type PageBlock = z.infer<typeof pageBlockSchema>;

// 9 Case Study Block Types
export const csTextBlockSchema = z.object({
  id: z.string().min(1).max(80),
  type: z.literal("text"),
  number: z.string().max(8).default(""),
  heading: z.string().min(1).max(140),
  html: z.string().max(20000),
});

export const csImageBlockSchema = z.object({
  id: z.string().min(1).max(80),
  type: z.literal("image"),
  url: z.string().min(1).max(500),
  alt: z.string().min(1).max(240),
  caption: z.string().max(240).default(""),
});

export const csGalleryBlockSchema = z.object({
  id: z.string().min(1).max(80),
  type: z.literal("gallery"),
  heading: z.string().max(120).default(""),
  autoplay: z.boolean().default(true),
  intervalMs: z.number().int().min(1000).max(12000).default(2000),
  transition: z.enum(["fade", "slide"]).default("fade"),
  images: z
    .array(
      z.object({
        url: z.string().min(1).max(500),
        alt: z.string().min(1).max(240),
        caption: z.string().max(240).default(""),
      })
    )
    .min(1)
    .max(20),
});

export const csVideoBlockSchema = z.object({
  id: z.string().min(1).max(80),
  type: z.literal("video"),
  title: z.string().min(1).max(140),
  url: videoUrlSchema,
  caption: z.string().max(240).default(""),
});

export const csQuoteBlockSchema = z.object({
  id: z.string().min(1).max(80),
  type: z.literal("quote"),
  quote: z.string().min(1).max(600),
  author: z.string().max(100).default(""),
  role: z.string().max(120).default(""),
});

export const csMetricsBlockSchema = z.object({
  id: z.string().min(1).max(80),
  type: z.literal("metrics"),
  heading: z.string().max(120).default(""),
  items: z
    .array(
      z.object({
        value: z.string().min(1).max(40),
        label: z.string().min(1).max(100),
      })
    )
    .min(1)
    .max(6),
});

export const csFigmaEmbedBlockSchema = z.object({
  id: z.string().min(1).max(80),
  type: z.literal("figma_embed"),
  title: z.string().min(1).max(140),
  url: figmaEmbedUrlSchema,
  caption: z.string().max(240).default(""),
});

export const csBeforeAfterBlockSchema = z.object({
  id: z.string().min(1).max(80),
  type: z.literal("before_after"),
  heading: z.string().max(120).default(""),
  beforeUrl: z.string().min(1).max(500),
  beforeAlt: z.string().min(1).max(240),
  beforeLabel: z.string().max(60).default("Before"),
  afterUrl: z.string().min(1).max(500),
  afterAlt: z.string().min(1).max(240),
  afterLabel: z.string().max(60).default("After"),
});

export const csProcessStepsBlockSchema = z.object({
  id: z.string().min(1).max(80),
  type: z.literal("process_steps"),
  number: z.string().max(8).default("03"),
  heading: z.string().min(1).max(120),
  steps: z
    .array(
      z.object({
        step: z.string().min(1).max(10),
        title: z.string().min(1).max(120),
        detail: z.string().min(1).max(500),
      })
    )
    .min(1)
    .max(8),
});

export const caseStudyBlockSchema = z.discriminatedUnion("type", [
  csTextBlockSchema,
  csImageBlockSchema,
  csGalleryBlockSchema,
  csVideoBlockSchema,
  csQuoteBlockSchema,
  csMetricsBlockSchema,
  csFigmaEmbedBlockSchema,
  csBeforeAfterBlockSchema,
  csProcessStepsBlockSchema,
]);

export type CaseStudyBlock = z.infer<typeof caseStudyBlockSchema>;

// Other entity schemas
export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Must be a valid hex color (#RGB or #RRGGBB)");

export const safeFontSchema = z.enum([
  "Archivo",
  "Plus Jakarta Sans",
  "Inter",
  "DM Sans",
  "Space Grotesk",
  "Manrope",
  "IBM Plex Sans",
  "Bricolage Grotesque",
]);

export const themeTokensSchema = z.object({
  colors: z.record(z.string(), hexColorSchema),
  fonts: z.object({
    display: safeFontSchema,
    sans: safeFontSchema,
  }),
  typeScale: z.record(z.string(), z.string().max(80)),
  spacing: z.record(z.string(), z.string().max(40)),
  radii: z.record(z.string(), z.string().max(40)),
  shadows: z.record(z.string(), z.string().max(260)),
  containerMax: z.string().regex(/^\d{3,4}px$/, "Use pixel value e.g. 1280px"),
  customCssRaw: z.string().max(8000).default(""),
});

export const siteSettingsSchema = z.object({
  siteName: z.string().min(1).max(120),
  monogram: z.string().min(1).max(6),
  firstName: z.string().min(1).max(40),
  lastName: z.string().min(1).max(40),
  roleTitle: z.string().min(1).max(120),
  valueProp: z.string().min(1).max(260),
  location: z.string().min(1).max(120),
  email: z.string().email().max(160),
  availabilityLabel: z.string().max(80),
  availabilityEnabled: z.boolean(),
  faviconUrl: z.string().max(500),
  defaultOgImageUrl: z.string().max(500),
  canonicalUrl: z.string().url().max(300),
  language: z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/).default("en"),
  analyticsId: z
    .string()
    .max(80)
    .regex(/^$|^[A-Za-z0-9.-]+$/, "Invalid analytics ID"),
  robotsTxt: z.string().max(2000),
  copyrightText: z.string().max(160),
});

export const contactMessageInputSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(120),
  email: z.string().trim().email("Please enter a valid email").max(160),
  subject: z.string().trim().max(160).default(""),
  body: z.string().trim().min(10, "Message must be at least 10 characters").max(4000),
  website: z.string().max(200).optional(), // Honeypot field — bots fill this
  turnstileToken: z.string().max(2048).optional(),
});

export const redirectInputSchema = z.object({
  fromPath: z.string().trim().regex(/^\/[a-zA-Z0-9\-_/.]*$/, "Must start with /"),
  toPath: safeHrefSchema,
  statusCode: z.union([z.literal(301), z.literal(302)]).default(301),
  enabled: z.boolean().default(true),
});

export const navigationItemInputSchema = z.object({
  location: z.enum(["header", "footer"]),
  label: z.string().trim().min(1).max(40),
  href: safeHrefSchema,
  iconName: iconNameSchema.default(""),
  isCta: z.boolean().default(false),
  showCountFrom: z.enum(["work", "process"]).nullable().optional(),
  openNewTab: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(999).default(0),
  visible: z.boolean().default(true),
});

export const socialLinkInputSchema = z.object({
  label: z.string().trim().min(1).max(40),
  href: safeHrefSchema,
  iconName: iconNameSchema,
  placement: z.enum(["hero", "footer", "both"]).default("both"),
  sortOrder: z.number().int().min(0).max(999).default(0),
  visible: z.boolean().default(true),
});

export const pageInputSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1).max(160),
  status: z.enum(["draft", "scheduled", "published"]).default("draft"),
  scheduledFor: z.string().datetime().nullable().optional(),
  blocks: z.array(pageBlockSchema).max(40),
  seoTitle: z.string().max(120).default(""),
  seoDescription: z.string().max(320).default(""),
  seoOgImageUrl: z.string().max(500).default(""),
  seoCanonical: z.string().max(300).default(""),
  seoNoindex: z.boolean().default(false),
  isHome: z.boolean().default(false),
  changeNote: z.string().max(200).default(""),
});

export const caseStudyInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-z0-9][a-z0-9-]*$/, "Use lowercase letters, numbers, and hyphens"),
  title: z.string().trim().min(1).max(160),
  subtitle: z.string().max(160).default(""),
  year: z.string().max(20).default(""),
  role: z.string().max(120).default(""),
  timeline: z.string().max(80).default(""),
  tools: z.array(z.string().max(40)).max(20).default([]),
  cardLayout: z.enum(["desktop", "dual-web", "dual-phone"]).default("desktop"),
  cardImages: z
    .array(
      z.object({
        url: z.string().min(1).max(500),
        alt: z.string().min(1).max(240),
        width: z.number().int().positive().optional(),
        height: z.number().int().positive().optional(),
      })
    )
    .max(4)
    .default([]),
  overview: z.string().max(1000).default(""),
  outcomeSummary: z.string().max(240).default(""),
  outcomeIsPlaceholder: z.boolean().default(false),
  liveUrl: optionalSafeUrlSchema,
  repoUrl: optionalSafeUrlSchema,
  figmaUrl: optionalSafeUrlSchema,
  status: z.enum(["draft", "scheduled", "published"]).default("draft"),
  scheduledFor: z.string().datetime().nullable().optional(),
  sortOrder: z.number().int().min(0).max(999).default(0),
  featured: z.boolean().default(true),
  blocks: z.array(caseStudyBlockSchema).max(50),
  seoTitle: z.string().max(120).default(""),
  seoDescription: z.string().max(320).default(""),
  seoOgImageUrl: z.string().max(500).default(""),
  seoCanonical: z.string().max(300).default(""),
  changeNote: z.string().max(200).default(""),
});

export const backupPayloadSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string(),
  siteSettings: siteSettingsSchema,
  themeTokens: themeTokensSchema,
  navigationItems: z.array(navigationItemInputSchema),
  socialLinks: z.array(socialLinkInputSchema),
  redirects: z.array(redirectInputSchema),
  pages: z.array(pageInputSchema),
  caseStudies: z.array(caseStudyInputSchema),
});
