import { NextResponse } from "next/server";
import { desc, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { mediaAssets, mediaUsages } from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { getClientIp, requireAdminSession } from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";
import { processAndStoreImage, UploadValidationError } from "@/lib/media";

export async function GET(request: Request) {
  try {
    await requireAdminSession({ request, action: "media:read" });
    const db = await getDb();
    const assets = await db
      .select({
        id: mediaAssets.id,
        storageKeyBase: mediaAssets.storageKeyBase,
        filename: mediaAssets.filename,
        mimeType: mediaAssets.mimeType,
        bytes: mediaAssets.bytes,
        width: mediaAssets.width,
        height: mediaAssets.height,
        publicUrl: mediaAssets.publicUrl,
        variantsJson: mediaAssets.variantsJson,
        altText: mediaAssets.altText,
        tagsJson: mediaAssets.tagsJson,
        createdAt: mediaAssets.createdAt,
        updatedAt: mediaAssets.updatedAt,
        usageCount: sql<number>`(select count(*)::int from ${mediaUsages} where ${mediaUsages.mediaId} = ${mediaAssets.id})`,
      })
      .from(mediaAssets)
      .orderBy(desc(mediaAssets.createdAt));

    return NextResponse.json({ assets });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "media:write" });
    verifyCsrfToken(request, session.csrfToken);

    const form = await request.formData();
    const file = form.get("file");
    const altText = String(form.get("altText") ?? "").trim();
    const rawTags = String(form.get("tags") ?? "").trim();

    if (!altText) {
      throw new UploadValidationError("Alt text is required for accessibility.");
    }
    if (altText.length > 240) {
      throw new UploadValidationError("Alt text must be 240 characters or fewer.");
    }
    if (!(file instanceof File)) {
      throw new UploadValidationError("Please attach an image file.");
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const processed = await processAndStoreImage({
      buffer,
      originalFilename: file.name || "upload.png",
    });

    const tags = rawTags
      ? rawTags
          .split(",")
          .map((t) => t.trim().slice(0, 32))
          .filter(Boolean)
          .slice(0, 12)
      : [];

    const safeFilename = (file.name || "image.webp")
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .slice(0, 120);

    const db = await getDb();
    const [created] = await db
      .insert(mediaAssets)
      .values({
        storageKeyBase: processed.storageKeyBase,
        filename: safeFilename,
        mimeType: processed.mimeType,
        bytes: processed.bytes,
        width: processed.width,
        height: processed.height,
        publicUrl: processed.publicUrl,
        variantsJson: processed.variants,
        altText,
        tagsJson: tags,
        uploadedBy: session.userId,
      })
      .returning();

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "media.upload",
      entityType: "media",
      entityId: created.id,
      summary: `Uploaded "${safeFilename}" (${processed.width}x${processed.height}, ${processed.variants.length} optimized variants)`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    return NextResponse.json({ asset: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
