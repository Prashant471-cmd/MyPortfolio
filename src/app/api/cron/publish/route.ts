import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { and, eq, lte } from "drizzle-orm";
import { getDb } from "@/db";
import { caseStudies, pages } from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { safeEqualHex } from "@/lib/crypto";

export async function POST(request: Request) {
  const expected = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get("authorization") ?? "";
  const provided = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (!expected || expected.length < 16 || !provided || !safeEqualHex(provided, expected)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = await getDb();
  const now = new Date();

  const duePages = await db
    .select()
    .from(pages)
    .where(and(eq(pages.status, "scheduled"), lte(pages.scheduledFor, now)));

  for (const page of duePages) {
    await db
      .update(pages)
      .set({
        status: "published",
        publishedAt: now,
        publishedBlocksJson: page.draftBlocksJson,
        updatedAt: now,
      })
      .where(eq(pages.id, page.id));

    await recordAuditEvent({
      actorEmail: "system:cron",
      action: "page.scheduled_publish",
      entityType: "page",
      entityId: page.id,
      summary: `Published scheduled page "${page.title}"`,
    });
  }

  const dueStudies = await db
    .select()
    .from(caseStudies)
    .where(and(eq(caseStudies.status, "scheduled"), lte(caseStudies.scheduledFor, now)));

  for (const cs of dueStudies) {
    await db
      .update(caseStudies)
      .set({
        status: "published",
        publishedAt: now,
        publishedBlocksJson: cs.draftBlocksJson,
        updatedAt: now,
      })
      .where(eq(caseStudies.id, cs.id));

    await recordAuditEvent({
      actorEmail: "system:cron",
      action: "case_study.scheduled_publish",
      entityType: "case_study",
      entityId: cs.id,
      summary: `Published scheduled case study "${cs.title}"`,
    });
  }

  try {
    if (duePages.length > 0) revalidateTag("pages");
    if (dueStudies.length > 0) revalidateTag("case-studies");
  } catch {
    // Safe outside Next.js incremental cache runtime (e.g., direct integration tests)
  }

  return NextResponse.json({
    ok: true,
    publishedPages: duePages.length,
    publishedCaseStudies: dueStudies.length,
  });
}
