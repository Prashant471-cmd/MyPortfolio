import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  caseStudies,
  navigationItems,
  pages,
  redirects,
  siteSettings,
  socialLinks,
  themeTokens,
} from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { getClientIp, requireAdminSession } from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";
import { sanitizeScopedCss } from "@/lib/sanitize-css";
import { backupPayloadSchema } from "@/lib/validators/blocks";
import { sanitizeCaseStudyBlocks, sanitizePageBlocks } from "@/lib/sanitize-blocks";

export async function GET(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "backups:export" });
    const db = await getDb();

    const [settings] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
    const [theme] = await db.select().from(themeTokens).where(eq(themeTokens.id, 1)).limit(1);
    const nav = await db.select().from(navigationItems).orderBy(asc(navigationItems.sortOrder));
    const socials = await db.select().from(socialLinks).orderBy(asc(socialLinks.sortOrder));
    const redirectRows = await db.select().from(redirects).orderBy(asc(redirects.fromPath));
    const pageRows = await db.select().from(pages);
    const csRows = await db.select().from(caseStudies).orderBy(asc(caseStudies.sortOrder));

    // Secrets, password hashes, sessions, 2FA seeds, raw messages are NEVER exported
    const payload = {
      version: 1 as const,
      exportedAt: new Date().toISOString(),
      siteSettings: settings,
      themeTokens: theme
        ? {
            colors: theme.colorsJson,
            fonts: theme.fontsJson,
            typeScale: theme.typeScaleJson,
            spacing: theme.spacingJson,
            radii: theme.radiiJson,
            shadows: theme.shadowsJson,
            containerMax: theme.containerMax,
            customCssRaw: theme.customCssRaw,
          }
        : null,
      navigationItems: nav.map(({ id: _id, ...rest }) => rest),
      socialLinks: socials.map(({ id: _id, ...rest }) => rest),
      redirects: redirectRows.map(({ id: _id, createdAt: _c, ...rest }) => rest),
      pages: pageRows.map((p) => ({
        slug: p.slug,
        title: p.title,
        status: p.status,
        scheduledFor: p.scheduledFor ? p.scheduledFor.toISOString() : null,
        blocks: p.draftBlocksJson,
        seoTitle: p.seoTitle,
        seoDescription: p.seoDescription,
        seoOgImageUrl: p.seoOgImageUrl,
        seoCanonical: p.seoCanonical,
        seoNoindex: p.seoNoindex,
        isHome: p.isHome,
        changeNote: "",
      })),
      caseStudies: csRows.map((c) => ({
        slug: c.slug,
        title: c.title,
        subtitle: c.subtitle,
        year: c.year,
        role: c.role,
        timeline: c.timeline,
        tools: c.toolsJson,
        cardLayout: c.cardLayout,
        cardImages: c.cardImagesJson,
        overview: c.overview,
        outcomeSummary: c.outcomeSummary,
        outcomeIsPlaceholder: c.outcomeIsPlaceholder,
        liveUrl: c.liveUrl,
        repoUrl: c.repoUrl,
        figmaUrl: c.figmaUrl,
        status: c.status,
        scheduledFor: c.scheduledFor ? c.scheduledFor.toISOString() : null,
        sortOrder: c.sortOrder,
        featured: c.featured,
        blocks: c.draftBlocksJson,
        seoTitle: c.seoTitle,
        seoDescription: c.seoDescription,
        seoOgImageUrl: c.seoOgImageUrl,
        seoCanonical: c.seoCanonical,
        changeNote: "",
      })),
    };

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "backup.export",
      summary: `Exported JSON backup (${pageRows.length} pages, ${csRows.length} case studies)`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    return NextResponse.json(payload, {
      headers: {
        "Content-Disposition": `attachment; filename="portfolio-backup-${new Date().toISOString().slice(0, 10)}.json"`,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "backups:import" });
    verifyCsrfToken(request, session.csrfToken);

    const parsed = backupPayloadSchema.parse(await request.json());
    const cssResult = sanitizeScopedCss(parsed.themeTokens.customCssRaw);
    if (cssResult.error) {
      return NextResponse.json({ error: cssResult.error }, { status: 400 });
    }

    const db = await getDb();
    const now = new Date();

    await db.transaction(async (tx) => {
      await tx
        .insert(siteSettings)
        .values({ id: 1, ...parsed.siteSettings, updatedAt: now })
        .onConflictDoUpdate({
          target: siteSettings.id,
          set: { ...parsed.siteSettings, updatedAt: now },
        });

      await tx
        .insert(themeTokens)
        .values({
          id: 1,
          colorsJson: parsed.themeTokens.colors,
          fontsJson: parsed.themeTokens.fonts,
          typeScaleJson: parsed.themeTokens.typeScale,
          spacingJson: parsed.themeTokens.spacing,
          radiiJson: parsed.themeTokens.radii,
          shadowsJson: parsed.themeTokens.shadows,
          containerMax: parsed.themeTokens.containerMax,
          customCssRaw: parsed.themeTokens.customCssRaw,
          customCssSanitized: cssResult.css,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: themeTokens.id,
          set: {
            colorsJson: parsed.themeTokens.colors,
            fontsJson: parsed.themeTokens.fonts,
            typeScaleJson: parsed.themeTokens.typeScale,
            spacingJson: parsed.themeTokens.spacing,
            radiiJson: parsed.themeTokens.radii,
            shadowsJson: parsed.themeTokens.shadows,
            containerMax: parsed.themeTokens.containerMax,
            customCssRaw: parsed.themeTokens.customCssRaw,
            customCssSanitized: cssResult.css,
            updatedAt: now,
          },
        });

      await tx.delete(navigationItems);
      if (parsed.navigationItems.length > 0) {
        await tx.insert(navigationItems).values(
          parsed.navigationItems.map((n, i) => ({
            ...n,
            showCountFrom: n.showCountFrom ?? null,
            sortOrder: i,
          }))
        );
      }

      await tx.delete(socialLinks);
      if (parsed.socialLinks.length > 0) {
        await tx.insert(socialLinks).values(
          parsed.socialLinks.map((s, i) => ({ ...s, sortOrder: i }))
        );
      }

      await tx.delete(redirects);
      if (parsed.redirects.length > 0) {
        await tx.insert(redirects).values(parsed.redirects);
      }

      await tx.delete(pages);
      for (const p of parsed.pages) {
        const clean = sanitizePageBlocks(p.blocks);
        await tx.insert(pages).values({
          slug: p.slug,
          title: p.title,
          status: p.status,
          publishedAt: p.status === "published" ? now : null,
          scheduledFor: p.scheduledFor ? new Date(p.scheduledFor) : null,
          draftBlocksJson: clean,
          publishedBlocksJson: p.status === "published" ? clean : [],
          seoTitle: p.seoTitle,
          seoDescription: p.seoDescription,
          seoOgImageUrl: p.seoOgImageUrl,
          seoCanonical: p.seoCanonical,
          seoNoindex: p.seoNoindex,
          isHome: p.isHome,
          updatedBy: session.userId,
          updatedAt: now,
        });
      }

      await tx.delete(caseStudies);
      for (const c of parsed.caseStudies) {
        const clean = sanitizeCaseStudyBlocks(c.blocks);
        await tx.insert(caseStudies).values({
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
          liveUrl: c.liveUrl ?? null,
          repoUrl: c.repoUrl ?? null,
          figmaUrl: c.figmaUrl ?? null,
          status: c.status,
          publishedAt: c.status === "published" ? now : null,
          scheduledFor: c.scheduledFor ? new Date(c.scheduledFor) : null,
          sortOrder: c.sortOrder,
          featured: c.featured,
          draftBlocksJson: clean,
          publishedBlocksJson: c.status === "published" ? clean : [],
          seoTitle: c.seoTitle,
          seoDescription: c.seoDescription,
          seoOgImageUrl: c.seoOgImageUrl,
          seoCanonical: c.seoCanonical,
          updatedBy: session.userId,
          updatedAt: now,
        });
      }
    });

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "backup.import",
      summary: `Imported JSON backup (${parsed.pages.length} pages, ${parsed.caseStudies.length} case studies)`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    try {
      revalidateTag("pages");
      revalidateTag("case-studies");
      revalidateTag("theme");
      revalidateTag("settings");
      revalidateTag("navigation");
    } catch {}

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
