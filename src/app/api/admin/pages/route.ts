import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { pages } from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { getClientIp, requireAdminSession } from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";
import { syncMediaUsages } from "@/lib/media-usage";
import { createRevision } from "@/lib/revisions";
import { sanitizePageBlocks } from "@/lib/sanitize-blocks";
import { pageInputSchema } from "@/lib/validators/blocks";

export async function GET(request: Request) {
  try {
    await requireAdminSession({ request, action: "pages:read" });
    const db = await getDb();
    const rows = await db
      .select()
      .from(pages)
      .orderBy(desc(pages.isHome), pages.title);
    return NextResponse.json({ pages: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "pages:write" });
    await verifyCsrfToken(request, session.csrfToken);

    const parsed = pageInputSchema.parse(await request.json());
    if (parsed.status === "published" || parsed.status === "scheduled") {
      await requireAdminSession({ request, action: "pages:publish" });
    }

    const sanitizedBlocks = sanitizePageBlocks(parsed.blocks);
    const now = new Date();
    const db = await getDb();

    const [created] = await db
      .insert(pages)
      .values({
        slug: parsed.slug,
        title: parsed.title,
        status: parsed.status,
        publishedAt: parsed.status === "published" ? now : null,
        scheduledFor: parsed.scheduledFor ? new Date(parsed.scheduledFor) : null,
        draftBlocksJson: sanitizedBlocks,
        publishedBlocksJson: parsed.status === "published" ? sanitizedBlocks : [],
        seoTitle: parsed.seoTitle,
        seoDescription: parsed.seoDescription,
        seoOgImageUrl: parsed.seoOgImageUrl,
        seoCanonical: parsed.seoCanonical,
        seoNoindex: parsed.seoNoindex,
        isHome: parsed.isHome,
        updatedBy: session.userId,
        updatedAt: now,
      })
      .returning();

    await createRevision({
      entityType: "page",
      entityId: created.id,
      snapshot: {
        title: created.title,
        slug: created.slug,
        status: created.status,
        blocks: sanitizedBlocks,
      },
      changeNote: parsed.changeNote || "Created page",
      createdBy: session.userId,
    });

    await syncMediaUsages("page", created.id, sanitizedBlocks);

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: parsed.status === "published" ? "page.publish" : "page.create",
      entityType: "page",
      entityId: created.id,
      summary: `Created page "${created.title}" (${created.slug})`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    if (parsed.status === "published") revalidateTag("pages");
    return NextResponse.json({ page: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
