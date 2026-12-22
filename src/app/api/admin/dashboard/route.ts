import { NextResponse } from "next/server";
import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  auditLogs,
  caseStudies,
  contactMessages,
  mediaAssets,
  pages,
} from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { handleApiError } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "dashboard:read" });
    const db = await getDb();

    const [pageCounts] = await db
      .select({
        total: sql<number>`count(*)::int`,
        published: sql<number>`count(*) filter (where ${pages.status} = 'published')::int`,
        draft: sql<number>`count(*) filter (where ${pages.status} = 'draft')::int`,
      })
      .from(pages);

    const [csCounts] = await db
      .select({
        total: sql<number>`count(*)::int`,
        published: sql<number>`count(*) filter (where ${caseStudies.status} = 'published')::int`,
        draft: sql<number>`count(*) filter (where ${caseStudies.status} = 'draft')::int`,
        scheduled: sql<number>`count(*) filter (where ${caseStudies.status} = 'scheduled')::int`,
      })
      .from(caseStudies);

    const [mediaCount] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(mediaAssets);

    const [unreadCount] =
      session.role === "owner"
        ? await db
            .select({ total: sql<number>`count(*)::int` })
            .from(contactMessages)
            .where(eq(contactMessages.status, "unread"))
        : [{ total: 0 }];

    const recentAudit =
      session.role === "owner"
        ? await db
            .select({
              id: auditLogs.id,
              actorEmail: auditLogs.actorEmail,
              action: auditLogs.action,
              summary: auditLogs.summary,
              createdAt: auditLogs.createdAt,
            })
            .from(auditLogs)
            .orderBy(desc(auditLogs.createdAt))
            .limit(8)
        : [];

    const recentPages = await db
      .select({
        id: pages.id,
        slug: pages.slug,
        title: pages.title,
        status: pages.status,
        updatedAt: pages.updatedAt,
      })
      .from(pages)
      .orderBy(desc(pages.updatedAt))
      .limit(5);

    const recentCaseStudies = await db
      .select({
        id: caseStudies.id,
        slug: caseStudies.slug,
        title: caseStudies.title,
        status: caseStudies.status,
        updatedAt: caseStudies.updatedAt,
      })
      .from(caseStudies)
      .orderBy(desc(caseStudies.updatedAt))
      .limit(5);

    return NextResponse.json({
      stats: {
        pages: pageCounts,
        caseStudies: csCounts,
        media: mediaCount.total,
        unreadMessages: unreadCount.total,
      },
      recentAudit,
      recentPages,
      recentCaseStudies,
      user: {
        name: session.name,
        email: session.email,
        role: session.role,
      },
      csrfToken: session.csrfToken,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
