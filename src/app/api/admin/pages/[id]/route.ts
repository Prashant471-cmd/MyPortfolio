import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { pages } from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { getClientIp, requireAdminSession } from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";
import { syncMediaUsages } from "@/lib/media-usage";
import { createRevision } from "@/lib/revisions";
import { pageInputSchema } from "@/lib/validators/blocks";
import { sanitizePageBlocks } from "@/lib/sanitize-blocks";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession({ request, action: "pages:read" });
    const { id } = await context.params;
    const db = await getDb();
    const rows = await db.select().from(pages).where(eq(pages.id, id)).limit(1);
    if (!rows[0]) return NextResponse.json({ error: "Page not found" }, { status: 404 });
    return NextResponse.json({ page: rows[0] });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdminSession({ request, action: "pages:write" });
    await verifyCsrfToken(request, session.csrfToken);
    const { id } = await context.params;
    const body = (await request.json()) as Record<string, unknown>;
    const mode = body.mode === "publish" ? "publish" : body.mode === "schedule" ? "schedule" : "draft";
    const parsed = pageInputSchema.parse(body);

    if (mode === "publish" || mode === "schedule") {
      await requireAdminSession({ request, action: "pages:publish" });
    }

    const db = await getDb();
    const existing = await db.select().from(pages).where(eq(pages.id, id)).limit(1);
    if (!existing[0]) {
      return NextResponse.json({ error: "Page not found" }, { status: 404 });
    }

    const sanitizedBlocks = sanitizePageBlocks(parsed.blocks);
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
      .update(pages)
      .set({
        slug: existing[0].isHome ? "/" : parsed.slug,
        title: parsed.title,
        status: nextStatus,
        publishedAt:
          mode === "publish" ? now : existing[0].publishedAt,
        scheduledFor:
          mode === "schedule" && parsed.scheduledFor
            ? new Date(parsed.scheduledFor)
            : existing[0].scheduledFor,
        draftBlocksJson: sanitizedBlocks,
        publishedBlocksJson:
          mode === "publish" ? sanitizedBlocks : existing[0].publishedBlocksJson,
        seoTitle: parsed.seoTitle,
        seoDescription: parsed.seoDescription,
        seoOgImageUrl: parsed.seoOgImageUrl,
        seoCanonical: parsed.seoCanonical,
        seoNoindex: parsed.seoNoindex,
        updatedBy: session.userId,
        updatedAt: now,
      })
      .where(eq(pages.id, id))
      .returning();

    if (mode !== "draft" || body.saveRevision) {
      await createRevision({
        entityType: "page",
        entityId: id,
        snapshot: {
          title: updated.title,
          slug: updated.slug,
          status: updated.status,
          blocks: sanitizedBlocks,
          seoTitle: updated.seoTitle,
          seoDescription: updated.seoDescription,
        },
        changeNote:
          parsed.changeNote ||
          (mode === "publish" ? "Published changes" : mode === "schedule" ? "Scheduled publish" : "Saved revision"),
        createdBy: session.userId,
      });
    }

    await syncMediaUsages("page", id, {
      draft: sanitizedBlocks,
      published: updated.publishedBlocksJson,
    });

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action:
        mode === "publish"
          ? "page.publish"
          : mode === "schedule"
          ? "page.schedule"
          : "page.draft_save",
      entityType: "page",
      entityId: id,
      summary: `${mode === "publish" ? "Published" : mode === "schedule" ? "Scheduled" : "Saved draft for"} page "${updated.title}"`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    if (mode === "publish") {
      try {
        revalidateTag("pages");
      } catch {
        // Ignored outside Next.js request cache runtime (e.g., direct unit test)
      }
    }

    return NextResponse.json({ page: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdminSession({ request, action: "pages:delete" });
    await verifyCsrfToken(request, session.csrfToken);
    const { id } = await context.params;
    const db = await getDb();

    const rows = await db.select().from(pages).where(eq(pages.id, id)).limit(1);
    if (!rows[0]) return NextResponse.json({ error: "Page not found" }, { status: 404 });
    if (rows[0].isHome) {
      return NextResponse.json(
        { error: "The home page cannot be deleted." },
        { status: 400 }
      );
    }

    await db.delete(pages).where(eq(pages.id, id));
    await syncMediaUsages("page", id, []);

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "page.delete",
      entityType: "page",
      entityId: id,
      summary: `Deleted page "${rows[0].title}" (${rows[0].slug})`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    try {
      revalidateTag("pages");
    } catch {
      // safe in unit test context
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
