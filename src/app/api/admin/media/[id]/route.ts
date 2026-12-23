import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { mediaAssets } from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { getClientIp, requireAdminSession } from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";
import { deleteStoredObjects } from "@/lib/media";
import { getMediaUsages } from "@/lib/media-usage";

const patchSchema = z.object({
  filename: z.string().trim().min(1).max(120).optional(),
  altText: z.string().trim().min(1, "Alt text is required").max(240).optional(),
  tags: z.array(z.string().trim().max(32)).max(12).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdminSession({ request, action: "media:write" });
    await verifyCsrfToken(request, session.csrfToken);
    const { id } = await context.params;
    const parsed = patchSchema.parse(await request.json());

    const db = await getDb();
    const existing = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);
    if (!existing[0]) {
      return NextResponse.json({ error: "Media asset not found" }, { status: 404 });
    }

    const [updated] = await db
      .update(mediaAssets)
      .set({
        ...(parsed.filename
          ? { filename: parsed.filename.replace(/[^a-zA-Z0-9._-]/g, "_") }
          : {}),
        ...(parsed.altText ? { altText: parsed.altText } : {}),
        ...(parsed.tags ? { tagsJson: parsed.tags } : {}),
        updatedAt: new Date(),
      })
      .where(eq(mediaAssets.id, id))
      .returning();

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "media.update",
      entityType: "media",
      entityId: id,
      summary: `Updated metadata for "${updated.filename}"`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    return NextResponse.json({ asset: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdminSession({ request, action: "media:delete" });
    await verifyCsrfToken(request, session.csrfToken);
    const { id } = await context.params;
    const db = await getDb();

    const rows = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.id, id))
      .limit(1);
    if (!rows[0]) {
      return NextResponse.json({ error: "Media asset not found" }, { status: 404 });
    }

    // Refuse deletion if still used in any draft/published page or case study
    const usages = await getMediaUsages(id);
    if (usages.length > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete "${rows[0].filename}" because it is referenced in ${usages.length} location(s). Remove it from those pages/case studies first.`,
          usages,
        },
        { status: 409 }
      );
    }

    await db.delete(mediaAssets).where(eq(mediaAssets.id, id));

    const keysToDelete = (rows[0].variantsJson ?? [])
      .map((v) => v.key)
      .filter((k) => k && !k.startsWith("public/media/"));
    if (keysToDelete.length > 0) {
      await deleteStoredObjects(keysToDelete);
    }

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "media.delete",
      entityType: "media",
      entityId: id,
      summary: `Deleted unused media "${rows[0].filename}"`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
