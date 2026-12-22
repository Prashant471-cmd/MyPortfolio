import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { rateLimits } from "@/db/schema";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

export async function checkRateLimit(
  key: string,
  maxRequests: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const db = await getDb();
  const now = new Date();
  const windowEndsAt = new Date(now.getTime() + windowSeconds * 1000);

  const rows = await db
    .select()
    .from(rateLimits)
    .where(eq(rateLimits.key, key))
    .limit(1);

  const existing = rows[0];
  if (!existing || existing.windowEndsAt <= now) {
    await db
      .insert(rateLimits)
      .values({ key, count: 1, windowEndsAt })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: { count: 1, windowEndsAt },
      });
    return { allowed: true, remaining: Math.max(0, maxRequests - 1), resetAt: windowEndsAt };
  }

  if (existing.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: existing.windowEndsAt };
  }

  const [updated] = await db
    .update(rateLimits)
    .set({ count: sql`${rateLimits.count} + 1` })
    .where(eq(rateLimits.key, key))
    .returning({ count: rateLimits.count, windowEndsAt: rateLimits.windowEndsAt });

  return {
    allowed: updated.count <= maxRequests,
    remaining: Math.max(0, maxRequests - updated.count),
    resetAt: updated.windowEndsAt,
  };
}
