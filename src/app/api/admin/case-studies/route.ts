import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { getDb } from "@/db";
import { caseStudies } from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { getClientIp, requireAdminSession } from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";
import { syncMediaUsages } from "@/lib/media-usage";
import { createRevision } from "@/lib/revisions";
import { sanitizeCaseStudyBlocks } from "@/lib/sanitize-blocks";
import { caseStudyInputSchema } from "@/lib/validators/blocks";

export async function GET(request: Request) {
  try {
    await requireAdminSession({ request, action: "case_studies:read" });
    const db = await getDb();
    const rows = await db
      .select()
      .from(caseStudies)
      .orderBy(asc(caseStudies.sortOrder), caseStudies.title);
    return NextResponse.json({ caseStudies: rows });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "case_studies:write" });
    await verifyCsrfToken(request, session.csrfToken);

    const parsed = caseStudyInputSchema.parse(await request.json());
    if (parsed.status === "published" || parsed.status === "scheduled") {
      await requireAdminSession({ request, action: "case_studies:publish" });
    }

    const sanitizedBlocks = sanitizeCaseStudyBlocks(parsed.blocks);
    const now = new Date();
    const db = await getDb();

    const [created] = await db
      .insert(caseStudies)
      .values({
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
        status: parsed.status,
        publishedAt: parsed.status === "published" ? now : null,
        scheduledFor: parsed.scheduledFor ? new Date(parsed.scheduledFor) : null,
        sortOrder: parsed.sortOrder,
        featured: parsed.featured,
        draftBlocksJson: sanitizedBlocks,
        publishedBlocksJson: parsed.status === "published" ? sanitizedBlocks : [],
        seoTitle: parsed.seoTitle,
        seoDescription: parsed.seoDescription,
        seoOgImageUrl: parsed.seoOgImageUrl,
        seoCanonical: parsed.seoCanonical,
        updatedBy: session.userId,
        updatedAt: now,
      })
      .returning();

    await createRevision({
      entityType: "case_study",
      entityId: created.id,
      snapshot: {
        title: created.title,
        status: created.status,
        blocks: sanitizedBlocks,
      },
      changeNote: parsed.changeNote || "Created case study",
      createdBy: session.userId,
    });

    await syncMediaUsages("case_study", created.id, {
      cardImages: parsed.cardImages,
      blocks: sanitizedBlocks,
    });

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action:
        parsed.status === "published" ? "case_study.publish" : "case_study.create",
      entityType: "case_study",
      entityId: created.id,
      summary: `Created case study "${created.title}" (${created.slug})`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    try {
      revalidateTag("case-studies");
    } catch {
      // safe in unit tests
    }

    return NextResponse.json({ caseStudy: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
