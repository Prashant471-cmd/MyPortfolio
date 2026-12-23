import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { caseStudies, pages, revisions, siteSettings, themeTokens } from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { getClientIp, requireAdminSession } from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";
import { createRevision, listRevisions, type RevisionEntityType } from "@/lib/revisions";
import { syncMediaUsages } from "@/lib/media-usage";
import { sanitizeScopedCss } from "@/lib/sanitize-css";

const restoreSchema = z.object({
  revisionId: z.string().uuid(),
});

export async function GET(request: Request) {
  try {
    await requireAdminSession({ request, action: "revisions:read" });
    const { searchParams } = new URL(request.url);
    const entityType = z
      .enum(["page", "case_study", "theme", "settings"])
      .parse(searchParams.get("entityType"));
    const entityId = z.string().min(1).max(120).parse(searchParams.get("entityId"));

    const rows = await listRevisions(entityType as RevisionEntityType, entityId);
    return NextResponse.json({ revisions: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "revisions:restore" });
    await verifyCsrfToken(request, session.csrfToken);

    const { revisionId } = restoreSchema.parse(await request.json());
    const db = await getDb();
    const rows = await db
      .select()
      .from(revisions)
      .where(eq(revisions.id, revisionId))
      .limit(1);
    const rev = rows[0];
    if (!rev) {
      return NextResponse.json({ error: "Revision not found" }, { status: 404 });
    }

    const snap = rev.snapshotJson as Record<string, unknown>;
    const now = new Date();

    if (rev.entityType === "page") {
      const blocks = Array.isArray(snap.blocks) ? snap.blocks : [];
      await db
        .update(pages)
        .set({
          draftBlocksJson: blocks,
          publishedBlocksJson: blocks,
          status: "published",
          publishedAt: now,
          updatedBy: session.userId,
          updatedAt: now,
        })
        .where(eq(pages.id, rev.entityId));
      await syncMediaUsages("page", rev.entityId, blocks);
      try {
        revalidateTag("pages");
      } catch {}
    } else if (rev.entityType === "case_study") {
      const blocks = Array.isArray(snap.blocks) ? snap.blocks : [];
      await db
        .update(caseStudies)
        .set({
          draftBlocksJson: blocks,
          publishedBlocksJson: blocks,
          status: "published",
          publishedAt: now,
          updatedBy: session.userId,
          updatedAt: now,
        })
        .where(eq(caseStudies.id, rev.entityId));
      await syncMediaUsages("case_study", rev.entityId, blocks);
      try {
        revalidateTag("case-studies");
      } catch {}
    } else if (rev.entityType === "theme") {
      await requireAdminSession({ request, action: "theme:write" });
      const rawCss = typeof snap.customCssRaw === "string" ? snap.customCssRaw : "";
      const sanitized = sanitizeScopedCss(rawCss);
      await db
        .update(themeTokens)
        .set({
          colorsJson: snap.colors as Record<string, string>,
          fontsJson: snap.fonts as { display: string; sans: string },
          typeScaleJson: snap.typeScale as Record<string, string>,
          spacingJson: snap.spacing as Record<string, string>,
          radiiJson: snap.radii as Record<string, string>,
          shadowsJson: snap.shadows as Record<string, string>,
          containerMax: String(snap.containerMax ?? "1280px"),
          customCssRaw: rawCss,
          customCssSanitized: sanitized.css,
          updatedAt: now,
        })
        .where(eq(themeTokens.id, 1));
      try {
        revalidateTag("theme");
      } catch {}
    } else if (rev.entityType === "settings") {
      await requireAdminSession({ request, action: "settings:write" });
      await db
        .update(siteSettings)
        .set({
          ...(snap as Record<string, unknown>),
          updatedAt: now,
        })
        .where(eq(siteSettings.id, 1));
      try {
        revalidateTag("settings");
      } catch {}
    }

    await createRevision({
      entityType: rev.entityType as RevisionEntityType,
      entityId: rev.entityId,
      snapshot: snap,
      changeNote: `Restored from version ${rev.versionNumber}`,
      createdBy: session.userId,
    });

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "revision.restore",
      entityType: rev.entityType,
      entityId: rev.entityId,
      summary: `Restored ${rev.entityType} to v${rev.versionNumber}`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    return NextResponse.json({ ok: true, restoredVersion: rev.versionNumber });
  } catch (err) {
    return handleApiError(err);
  }
}
