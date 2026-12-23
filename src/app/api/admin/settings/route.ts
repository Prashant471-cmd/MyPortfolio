import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { siteSettings } from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { getClientIp, requireAdminSession } from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";
import { createRevision } from "@/lib/revisions";
import { siteSettingsSchema } from "@/lib/validators/blocks";

export async function GET(request: Request) {
  try {
    await requireAdminSession({ request, action: "settings:read" });
    const db = await getDb();
    const rows = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
    return NextResponse.json({ settings: rows[0] ?? null });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "settings:write" });
    await verifyCsrfToken(request, session.csrfToken);

    const parsed = siteSettingsSchema.parse(await request.json());
    const db = await getDb();

    const [updated] = await db
      .insert(siteSettings)
      .values({ id: 1, ...parsed, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: siteSettings.id,
        set: { ...parsed, updatedAt: new Date() },
      })
      .returning();

    await createRevision({
      entityType: "settings",
      entityId: "1",
      snapshot: parsed,
      changeNote: "Updated site settings & SEO",
      createdBy: session.userId,
    });

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "settings.update",
      entityType: "settings",
      entityId: "1",
      summary: "Updated site settings and SEO metadata",
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    try {
      revalidateTag("settings");
    } catch {
      // safe in tests
    }

    return NextResponse.json({ settings: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
