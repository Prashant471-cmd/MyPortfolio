import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { redirects } from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { getClientIp, requireAdminSession } from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";
import { redirectInputSchema } from "@/lib/validators/blocks";

export async function GET(request: Request) {
  try {
    await requireAdminSession({ request, action: "settings:read" });
    const db = await getDb();
    const rows = await db.select().from(redirects).orderBy(asc(redirects.fromPath));
    return NextResponse.json({ redirects: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "redirects:write" });
    verifyCsrfToken(request, session.csrfToken);

    const parsed = z.array(redirectInputSchema).max(100).parse((await request.json()).redirects);
    const db = await getDb();

    await db.transaction(async (tx) => {
      await tx.delete(redirects);
      if (parsed.length > 0) {
        await tx.insert(redirects).values(parsed);
      }
    });

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "redirects.update",
      entityType: "redirects",
      summary: `Updated ${parsed.length} redirect rule(s)`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    const rows = await db.select().from(redirects).orderBy(asc(redirects.fromPath));
    return NextResponse.json({ redirects: rows });
  } catch (err) {
    return handleApiError(err);
  }
}
