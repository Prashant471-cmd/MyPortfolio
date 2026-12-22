import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { getDb, getDbState } from "./index";
import {
  caseStudies,
  mediaAssets,
  navigationItems,
  pages,
  siteSettings,
  socialLinks,
  themeTokens,
  users,
} from "./schema";
import {
  DEFAULT_CASE_STUDIES,
  DEFAULT_HOME_BLOCKS,
  DEFAULT_MEDIA_ASSETS,
  DEFAULT_NAV_ITEMS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SOCIAL_LINKS,
  DEFAULT_THEME_TOKENS,
} from "./default-content";
import { hashPassword, isStrongPassword } from "../lib/auth";
import { createRevision } from "../lib/revisions";
import { syncMediaUsages } from "../lib/media-usage";

export async function runSeed(options: { closeAfter?: boolean } = {}) {
  const db = await getDb();

  // 1. Site settings singleton
  await db
    .insert(siteSettings)
    .values({ id: 1, ...DEFAULT_SITE_SETTINGS })
    .onConflictDoNothing();

  // 2. Theme tokens singleton
  await db
    .insert(themeTokens)
    .values({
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
    })
    .onConflictDoNothing();

  // 3. Navigation items (seed only if table is empty)
  const existingNav = await db.select().from(navigationItems).limit(1);
  if (existingNav.length === 0) {
    await db.insert(navigationItems).values(DEFAULT_NAV_ITEMS);
  }

  // 4. Social links (seed only if table is empty)
  const existingSocials = await db.select().from(socialLinks).limit(1);
  if (existingSocials.length === 0) {
    await db.insert(socialLinks).values(DEFAULT_SOCIAL_LINKS);
  }

  // 5. Media assets (point to existing optimized WebPs under public/media/)
  for (const m of DEFAULT_MEDIA_ASSETS) {
    const abs = path.resolve(process.cwd(), "public", "media", m.file);
    const bytes = existsSync(abs) ? statSync(abs).size : 0;
    await db
      .insert(mediaAssets)
      .values({
        storageKeyBase: m.key,
        filename: m.file,
        mimeType: "image/webp",
        bytes,
        width: m.w,
        height: m.h,
        publicUrl: `/media/${m.file}`,
        variantsJson: [
          {
            format: "webp",
            width: m.w,
            url: `/media/${m.file}`,
            key: `public/media/${m.file}`,
            bytes,
          },
        ],
        altText: m.alt,
        tagsJson: m.tags,
      })
      .onConflictDoNothing();
  }

  // 6. Home page
  const now = new Date();
  const [homePage] = await db
    .insert(pages)
    .values({
      slug: "/",
      title: "Home",
      status: "published",
      publishedAt: now,
      draftBlocksJson: DEFAULT_HOME_BLOCKS,
      publishedBlocksJson: DEFAULT_HOME_BLOCKS,
      seoTitle: DEFAULT_SITE_SETTINGS.siteName,
      seoDescription:
        "Portfolio of Prashant Deuja, a Kathmandu-based BSc.IT student, UI/UX designer, and front-end developer building clear digital interfaces from Figma to React.",
      seoOgImageUrl: "/og-image.png",
      seoCanonical: "https://prashantdeuja.com.np/",
      isHome: true,
    })
    .onConflictDoNothing()
    .returning();

  if (homePage) {
    await createRevision({
      entityType: "page",
      entityId: homePage.id,
      snapshot: { title: homePage.title, blocks: DEFAULT_HOME_BLOCKS },
      changeNote: "Initial migration from static portfolio",
    });
    await syncMediaUsages("page", homePage.id, DEFAULT_HOME_BLOCKS);
  }

  // 7. Case studies (4 published + 3 resume drafts)
  for (const cs of DEFAULT_CASE_STUDIES) {
    const [inserted] = await db
      .insert(caseStudies)
      .values({
        slug: cs.slug,
        title: cs.title,
        subtitle: cs.subtitle,
        year: cs.year,
        role: cs.role,
        timeline: cs.timeline,
        toolsJson: cs.tools,
        cardLayout: cs.cardLayout,
        cardImagesJson: cs.cardImages,
        overview: cs.overview,
        outcomeSummary: cs.outcomeSummary,
        outcomeIsPlaceholder: cs.outcomeIsPlaceholder,
        liveUrl: cs.liveUrl,
        repoUrl: cs.repoUrl,
        figmaUrl: cs.figmaUrl,
        status: cs.status,
        publishedAt: cs.status === "published" ? now : null,
        sortOrder: cs.sortOrder,
        featured: cs.featured,
        draftBlocksJson: cs.blocks,
        publishedBlocksJson: cs.status === "published" ? cs.blocks : [],
        seoTitle: `${cs.title} — Prashant Deuja`,
        seoDescription: cs.overview,
      })
      .onConflictDoNothing()
      .returning();

    if (inserted) {
      await createRevision({
        entityType: "case_study",
        entityId: inserted.id,
        snapshot: { title: cs.title, status: cs.status, blocks: cs.blocks },
        changeNote: "Initial migration from portfolio & resume",
      });
      await syncMediaUsages("case_study", inserted.id, {
        cardImages: cs.cardImages,
        blocks: cs.blocks,
      });
    }
  }

  // 8. Owner account (ONLY created from environment variables — NEVER hardcoded!)
  const ownerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const ownerName = process.env.OWNER_NAME?.trim() || "Prashant Deuja";
  const ownerPassword = process.env.OWNER_PASSWORD;

  if (ownerEmail && ownerPassword) {
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, ownerEmail))
      .limit(1);

    if (existing.length === 0) {
      const check = isStrongPassword(ownerPassword);
      if (!check.ok) {
        throw new Error(`OWNER_PASSWORD rejected: ${check.reason}`);
      }
      const passwordHash = await hashPassword(ownerPassword);
      await db.insert(users).values({
        email: ownerEmail,
        name: ownerName,
        passwordHash,
        role: "owner",
        twoFactorEnabled: false,
        mustEnroll2fa: true, // Forces TOTP 2FA setup on first login!
      });
      console.log(`[db:seed] Created owner account ${ownerEmail} (2FA enrollment required on first login).`);
    } else {
      console.log(`[db:seed] Owner account ${ownerEmail} already exists.`);
    }
  } else {
    console.log(
      "[db:seed] Skipped owner user creation (set OWNER_EMAIL and OWNER_PASSWORD in env to create owner)."
    );
  }

  console.log("[db:seed] Portfolio content seeded successfully.");

  if (options.closeAfter) {
    await getDbState().close();
  }
}

// Run when invoked directly via `tsx src/db/seed.ts`
const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] &&
  process.argv[1].endsWith("seed.ts");

if (isDirectRun) {
  runSeed({ closeAfter: true }).catch((err) => {
    console.error("[db:seed] Failed:", err);
    process.exit(1);
  });
}
