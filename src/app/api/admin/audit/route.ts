import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import { auditLogs } from "@/db/schema";
import { requireAdminSession } from "@/lib/auth";
import { handleApiError } from "@/lib/http";

export async function GET(request: Request) {
  try {
    await requireAdminSession({ request, action: "audit:read" });
    const db = await getDb();
    const logs = await db
      .select()
      .from(auditLogs)
      .orderBy(desc(auditLogs.createdAt))
      .limit(200);
    return NextResponse.json({ logs });
  } catch (err) {
    return handleApiError(err);
  }
}
