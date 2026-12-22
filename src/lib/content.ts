import { unstable_cache } from "next/cache";
import { and, asc, eq, isNull, lte, or } from "drizzle-orm";
import { getDb } from "@/db";
import {
  caseStudies,
  navigationItems,
  pages,
  siteSettings,
  socialLinks,
  themeTokens,
} from "@/db/schema";
import {
  DEFAULT_CASE_STUDIES,
  DEFAULT_HOME_BLOCKS,
  DEFAULT_NAV_ITEMS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SOCIAL_LINKS,
  DEFAULT_THEME_TOKENS,
} from "@/db/default-content";
import type { CaseStudyBlock, PageBlock } from "@/lib/validators/blocks";

function isPublishedNow(status: string, publishedAt: Date | null): boolean {
  if (status !== "published") return false;
  if (!publishedAt) return true;
  return publishedAt.getTime() <= Date.now();
}

export const getPublicSettings = unstable_cache(
  async () => {
    try {
      const db = await getDb();
      const rows = await db
        .select()
        .from(siteSettings)
        .where(eq(siteSettings.id, 1))
        .limit(1);
      return rows[0] ?? { id: 1, ...DEFAULT_SITE_SETTINGS, updatedAt: new Date() };
    } catch {
      return { id: 1, ...DEFAULT_SITE_SETTINGS, updatedAt: new Date() };
    }
  },
  ["public-settings"],
  { tags: ["settings"], revalidate: 300 }
);

export const getPublicTheme = unstable_cache(
  async () => {
    try {
      const db = await getDb();
      const rows = await db
        .select()
        .from(themeTokens)
        .where(eq(themeTokens.id, 1))
        .limit(1);
      if (rows[0]) return rows[0];
    } catch {
      // Fallback to default design tokens if DB unavailable at initial build
    }
    return {
      id: 1,
      colorsJson: DEFAULT_THEME_TOKENS.colors,
      fontsJson: DEFAULT_THEME_TOKENS.fonts,
      typeScaleJson: DEFAULT_THEME_TOKENS.typeScale,
      spacingJson: DEFAULT_THEME_TOKENS.spacing,
      radiiJson: DEFAULT_THEME_TOKENS.radii,
      shadowsJson: DEFAULT_THEME_TOKENS.shadows,
      containerMax: DEFAULT_THEME_TOKENS.containerMax,
      customCssRaw: "",
      customCssSanitized: "",
      updatedAt: new Date(),
    };
  },
  ["public-theme"],
  { tags: ["theme"], revalidate: 300 }
);

export const getPublicNavigation = unstable_cache(
  async () => {
    try {
      const db = await getDb();
      const nav = await db
        .select()
        .from(navigationItems)
        .where(eq(navigationItems.visible, true))
        .orderBy(asc(navigationItems.location), asc(navigationItems.sortOrder));
      const socials = await db
        .select()
        .from(socialLinks)
        .where(eq(socialLinks.visible, true))
        .orderBy(asc(socialLinks.sortOrder));
      if (nav.length > 0 || socials.length > 0) {
        return { nav, socials };
      }
    } catch {
      // Fallback
    }
    return {
      nav: DEFAULT_NAV_ITEMS.map((item, idx) => ({ id: `default-nav-${idx}`, ...item })),
      socials: DEFAULT_SOCIAL_LINKS.map((item, idx) => ({ id: `default-soc-${idx}`, ...item })),
    };
  },
  ["public-navigation"],
  { tags: ["navigation"], revalidate: 300 }
);

export const getPublishedCaseStudies = unstable_cache(
  async () => {
    try {
      const db = await getDb();
      const now = new Date();
      const rows = await db
        .select()
        .from(caseStudies)
        .where(
          and(
            eq(caseStudies.status, "published"),
            or(isNull(caseStudies.publishedAt), lte(caseStudies.publishedAt, now))
          )
        )
        .orderBy(asc(caseStudies.sortOrder), caseStudies.title);
      return rows.map((row) => ({
        ...row,
        blocks: (row.publishedBlocksJson ?? []) as CaseStudyBlock[],
      }));
    } catch {
      return DEFAULT_CASE_STUDIES.filter((c) => c.status === "published").map((c, idx) => ({
        id: `default-cs-${idx}`,
        slug: c.slug,
        title: c.title,
        subtitle: c.subtitle,
        year: c.year,
        role: c.role,
        timeline: c.timeline,
        toolsJson: c.tools,
        cardLayout: c.cardLayout,
        cardImagesJson: c.cardImages,
        overview: c.overview,
        outcomeSummary: c.outcomeSummary,
        outcomeIsPlaceholder: c.outcomeIsPlaceholder,
        liveUrl: c.liveUrl,
        repoUrl: c.repoUrl,
        figmaUrl: c.figmaUrl,
        status: c.status,
        publishedAt: new Date(),
        scheduledFor: null,
        sortOrder: c.sortOrder,
        featured: c.featured,
        draftBlocksJson: c.blocks,
        publishedBlocksJson: c.blocks,
        seoTitle: `${c.title} — Prashant Deuja`,
        seoDescription: c.overview,
        seoOgImageUrl: "",
        seoCanonical: "",
        updatedBy: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        blocks: c.blocks,
      }));
    }
  },
  ["public-case-studies"],
  { tags: ["case-studies"], revalidate: 300 }
);

export const getPublishedPageBySlug = unstable_cache(
  async (slug: string) => {
    try {
      const db = await getDb();
      const now = new Date();
      const rows = await db
        .select()
        .from(pages)
        .where(
          and(
            eq(pages.slug, slug),
            eq(pages.status, "published"),
            or(isNull(pages.publishedAt), lte(pages.publishedAt, now))
          )
        )
        .limit(1);
      if (rows[0]) {
        return {
          ...rows[0],
          blocks: (rows[0].publishedBlocksJson ?? []) as PageBlock[],
        };
      }
      return null;
    } catch {
      if (slug === "/") {
        return {
          id: "default-home",
          slug: "/",
          title: "Home",
          status: "published" as const,
          publishedAt: new Date(),
          scheduledFor: null,
          draftBlocksJson: DEFAULT_HOME_BLOCKS,
          publishedBlocksJson: DEFAULT_HOME_BLOCKS,
          seoTitle: DEFAULT_SITE_SETTINGS.siteName,
          seoDescription:
            "Portfolio of Prashant Deuja, a Kathmandu-based BSc.IT student, UI/UX designer, and front-end developer building clear digital interfaces from Figma to React.",
          seoOgImageUrl: "/og-image.png",
          seoCanonical: "https://prashantdeuja.com.np/",
          seoNoindex: false,
          isHome: true,
          updatedBy: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          blocks: DEFAULT_HOME_BLOCKS,
        };
      }
      return null;
    }
  },
  ["public-page-by-slug"],
  { tags: ["pages"], revalidate: 300 }
);

export const getAllPublishedPages = unstable_cache(
  async () => {
    try {
      const db = await getDb();
      const rows = await db.select().from(pages);
      return rows.filter((p) => isPublishedNow(p.status, p.publishedAt));
    } catch {
      return [];
    }
  },
  ["public-all-pages"],
  { tags: ["pages"], revalidate: 300 }
);

/** Uncached draft loader used ONLY by authenticated /admin preview routes */
export async function getDraftPageBySlug(slug: string) {
  const db = await getDb();
  const rows = await db.select().from(pages).where(eq(pages.slug, slug)).limit(1);
  if (!rows[0]) return null;
  return {
    ...rows[0],
    blocks: (rows[0].draftBlocksJson ?? []) as PageBlock[],
  };
}

export async function getDraftCaseStudyBySlug(slug: string) {
  const db = await getDb();
  const rows = await db
    .select()
    .from(caseStudies)
    .where(eq(caseStudies.slug, slug))
    .limit(1);
  if (!rows[0]) return null;
  return {
    ...rows[0],
    blocks: (rows[0].draftBlocksJson ?? []) as CaseStudyBlock[],
  };
}
