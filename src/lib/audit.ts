import { getDb } from "@/db";
import { auditLogs } from "@/db/schema";
import { hashIp } from "./crypto";

export async function recordAuditEvent(params: {
  actorUserId?: string | null;
  actorEmail?: string;
  action: string;
  entityType?: string;
  entityId?: string;
  summary: string;
  diffJson?: Record<string, unknown> | null;
  ip?: string;
  userAgent?: string;
}): Promise<void> {
  try {
    const db = await getDb();
    await db.insert(auditLogs).values({
      actorUserId: params.actorUserId ?? null,
      actorEmail: params.actorEmail ?? "",
      action: params.action.slice(0, 80),
      entityType: (params.entityType ?? "").slice(0, 60),
      entityId: (params.entityId ?? "").slice(0, 120),
      summary: params.summary.slice(0, 500),
      diffJson: params.diffJson ?? null,
      ipHash: hashIp(params.ip ?? ""),
      userAgent: (params.userAgent ?? "").slice(0, 240),
    });
  } catch (err) {
    // Log without breaking caller response while never leaking internals
    console.error("[audit] Failed to persist event:", err instanceof Error ? err.message : err);
  }
}
