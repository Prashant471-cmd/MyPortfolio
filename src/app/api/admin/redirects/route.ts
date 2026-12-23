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
    await verifyCsrfToken(request, session.csrfToken);

    const raw = (await request.json()) as { redirects?: unknown };
    const parsed = z.array(redirectInputSchema).max(100).parse(raw.redirects);
    const db = await getDb();

    await db.batch([
      db.delete(redirects),
      ...parsed.map((r) => db.insert(redirects).values(r)),
    ]);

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
