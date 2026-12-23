import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { caseStudies } from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { getClientIp, requireAdminSession } from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";
import { syncMediaUsages } from "@/lib/media-usage";
import { createRevision } from "@/lib/revisions";
import { caseStudyInputSchema } from "@/lib/validators/blocks";
import { sanitizeCaseStudyBlocks } from "@/lib/sanitize-blocks";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession({ request, action: "case_studies:read" });
    const { id } = await context.params;
    const db = await getDb();
    const rows = await db
      .select()
      .from(caseStudies)
      .where(eq(caseStudies.id, id))
      .limit(1);
    if (!rows[0]) {
      return NextResponse.json({ error: "Case study not found" }, { status: 404 });
    }
    return NextResponse.json({ caseStudy: rows[0] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdminSession({ request, action: "case_studies:write" });
    await verifyCsrfToken(request, session.csrfToken);
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const mode = body.mode === "publish" ? "publish" : body.mode === "schedule" ? "schedule" : "draft";
    const parsed = caseStudyInputSchema.parse(body);

    if (mode === "publish" || mode === "schedule") {
      await requireAdminSession({ request, action: "case_studies:publish" });
    }

    const db = await getDb();
    const existing = await db
      .select()
      .from(caseStudies)
      .where(eq(caseStudies.id, id))
      .limit(1);
    if (!existing[0]) {
      return NextResponse.json({ error: "Case study not found" }, { status: 404 });
    }

    const sanitizedBlocks = sanitizeCaseStudyBlocks(parsed.blocks);
    const now = new Date();
    const nextStatus =
      mode === "publish"
        ? "published"
        : mode === "schedule"
        ? "scheduled"
        : existing[0].status === "published"
        ? "published"
        : "draft";

    const [updated] = await db
      .update(caseStudies)
      .set({
        slug: parsed.slug,
        title: parsed.title,
        subtitle: parsed.subtitle,
        year: parsed.year,
        role: parsed.role,
        timeline: parsed.timeline,
        toolsJson: parsed.tools,
        cardLayout: parsed.cardLayout,
        cardImagesJson: parsed.cardImages,
        overview: parsed.overview,
        outcomeSummary: parsed.outcomeSummary,
        outcomeIsPlaceholder: parsed.outcomeIsPlaceholder,
        liveUrl: parsed.liveUrl ?? null,
        repoUrl: parsed.repoUrl ?? null,
        figmaUrl: parsed.figmaUrl ?? null,
        status: nextStatus,
        publishedAt: mode === "publish" ? now : existing[0].publishedAt,
        scheduledFor:
          mode === "schedule" && parsed.scheduledFor
            ? new Date(parsed.scheduledFor)
            : existing[0].scheduledFor,
        sortOrder: parsed.sortOrder,
        featured: parsed.featured,
        draftBlocksJson: sanitizedBlocks,
        publishedBlocksJson:
          mode === "publish" ? sanitizedBlocks : existing[0].publishedBlocksJson,
        seoTitle: parsed.seoTitle,
        seoDescription: parsed.seoDescription,
        seoOgImageUrl: parsed.seoOgImageUrl,
        seoCanonical: parsed.seoCanonical,
        updatedBy: session.userId,
        updatedAt: now,
      })
      .where(eq(caseStudies.id, id))
      .returning();

    if (mode !== "draft" || body.saveRevision) {
      await createRevision({
        entityType: "case_study",
        entityId: id,
        snapshot: {
          title: updated.title,
          slug: updated.slug,
          status: updated.status,
          blocks: sanitizedBlocks,
        },
        changeNote:
          parsed.changeNote ||
          (mode === "publish" ? "Published changes" : mode === "schedule" ? "Scheduled publish" : "Saved revision"),
        createdBy: session.userId,
      });
    }

    await syncMediaUsages("case_study", id, {
      cardImages: parsed.cardImages,
      draft: sanitizedBlocks,
      published: updated.publishedBlocksJson,
    });

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action:
        mode === "publish"
          ? "case_study.publish"
          : mode === "schedule"
          ? "case_study.schedule"
          : "case_study.draft_save",
      entityType: "case_study",
      entityId: id,
      summary: `${mode === "publish" ? "Published" : mode === "schedule" ? "Scheduled" : "Saved draft for"} case study "${updated.title}"`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    if (mode === "publish") {
      try {
        revalidateTag("case-studies");
      } catch {
        // safe outside runtime cache
      }
    }
    return NextResponse.json({ caseStudy: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdminSession({ request, action: "case_studies:delete" });
    await verifyCsrfToken(request, session.csrfToken);
    const { id } = await context.params;
    const db = await getDb();

    const rows = await db
      .select()
      .from(caseStudies)
      .where(eq(caseStudies.id, id))
      .limit(1);
    if (!rows[0]) {
      return NextResponse.json({ error: "Case study not found" }, { status: 404 });
    }

    await db.delete(caseStudies).where(eq(caseStudies.id, id));
    await syncMediaUsages("case_study", id, []);

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "case_study.delete",
      entityType: "case_study",
      entityId: id,
      summary: `Deleted case study "${rows[0].title}"`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    try {
      revalidateTag("case-studies");
    } catch {
      // safe in unit tests
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
