import { and, eq, lte } from "drizzle-orm";
import { getDb } from "@/db";
import { caseStudies, pages } from "@/db/schema";
import { recordAuditEvent } from "./audit";

export async function publishDueScheduledContent(actorEmail = "system:cron"): Promise<{
  publishedPages: number;
  publishedCaseStudies: number;
}> {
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
      actorEmail,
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
      actorEmail,
      action: "case_study.scheduled_publish",
      entityType: "case_study",
      entityId: cs.id,
      summary: `Published scheduled case study "${cs.title}"`,
    });
  }

  return {
    publishedPages: duePages.length,
    publishedCaseStudies: dueStudies.length,
  };
}
