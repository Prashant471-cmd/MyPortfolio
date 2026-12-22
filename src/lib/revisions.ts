import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { revisions } from "@/db/schema";

export type RevisionEntityType = "page" | "case_study" | "theme" | "settings";

export async function createRevision(params: {
  entityType: RevisionEntityType;
  entityId: string;
  snapshot: Record<string, unknown>;
  changeNote?: string;
  createdBy?: string | null;
}): Promise<{ id: string; versionNumber: number }> {
  const db = await getDb();
  const latest = await db
    .select({ versionNumber: revisions.versionNumber })
    .from(revisions)
    .where(
      and(
        eq(revisions.entityType, params.entityType),
        eq(revisions.entityId, params.entityId)
      )
    )
    .orderBy(desc(revisions.versionNumber))
    .limit(1);

  const nextVersion = (latest[0]?.versionNumber ?? 0) + 1;
  const [created] = await db
    .insert(revisions)
    .values({
      entityType: params.entityType,
      entityId: params.entityId,
      versionNumber: nextVersion,
      snapshotJson: params.snapshot,
      changeNote: params.changeNote ?? "",
      createdBy: params.createdBy ?? null,
    })
    .returning({ id: revisions.id, versionNumber: revisions.versionNumber });

  return created;
}

export async function listRevisions(entityType: RevisionEntityType, entityId: string) {
  const db = await getDb();
  return db
    .select()
    .from(revisions)
    .where(
      and(eq(revisions.entityType, entityType), eq(revisions.entityId, entityId))
    )
    .orderBy(desc(revisions.versionNumber))
    .limit(50);
}
