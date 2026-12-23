import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { mediaAssets, mediaUsages } from "@/db/schema";
import { getStringEnv } from "./cf-env";

const URL_FIELD_RE = /(url|src|image)$/i;

/** Recursively collects string URLs pointing to media assets inside arbitrary block JSON */
export function extractReferencedUrls(value: unknown, out = new Set<string>()): Set<string> {
  if (!value) return out;
  const r2PublicUrl = getStringEnv("R2_PUBLIC_URL");
  if (typeof value === "string") {
    if (
      value.startsWith("/media/") ||
      value.startsWith("/api/media/") ||
      value.includes(".r2.cloudflarestorage.com/") ||
      (r2PublicUrl && value.startsWith(r2PublicUrl))
    ) {
      out.add(value);
    }
    return out;
  }
  if (Array.isArray(value)) {
    for (const item of value) extractReferencedUrls(item, out);
    return out;
  }
  if (typeof value === "object") {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (URL_FIELD_RE.test(k) || typeof v === "object") {
        extractReferencedUrls(v, out);
      }
    }
  }
  return out;
}

export async function syncMediaUsages(
  entityType: string,
  entityId: string,
  payload: unknown
): Promise<void> {
  const db = await getDb();
  const urls = extractReferencedUrls(payload);

  await db
    .delete(mediaUsages)
    .where(
      and(
        eq(mediaUsages.entityType, entityType),
        eq(mediaUsages.entityId, entityId)
      )
    );

  if (urls.size === 0) return;

  const allMedia = await db
    .select({
      id: mediaAssets.id,
      publicUrl: mediaAssets.publicUrl,
      variantsJson: mediaAssets.variantsJson,
    })
    .from(mediaAssets);

  const matched = new Map<string, string>();
  for (const asset of allMedia) {
    if (urls.has(asset.publicUrl)) {
      matched.set(asset.id, asset.publicUrl);
      continue;
    }
    const variantHit = (asset.variantsJson ?? []).find((v) => urls.has(v.url));
    if (variantHit) {
      matched.set(asset.id, variantHit.url);
    }
  }

  for (const [mediaId, fieldUrl] of matched.entries()) {
    await db
      .insert(mediaUsages)
      .values({
        mediaId,
        entityType,
        entityId,
        fieldPath: fieldUrl.slice(0, 180),
      })
      .onConflictDoNothing();
  }
}

export async function getMediaUsages(mediaId: string) {
  const db = await getDb();
  return db
    .select()
    .from(mediaUsages)
    .where(eq(mediaUsages.mediaId, mediaId));
}
