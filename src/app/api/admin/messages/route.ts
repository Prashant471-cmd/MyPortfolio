import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { contactMessages } from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { getClientIp, requireAdminSession } from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";

const patchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["unread", "read", "archived"]),
});

export async function GET(request: Request) {
  try {
    await requireAdminSession({ request, action: "messages:read" });
    const db = await getDb();
    const messages = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt))
      .limit(200);
    return NextResponse.json({ messages });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "messages:write" });
    await verifyCsrfToken(request, session.csrfToken);
    const parsed = patchSchema.parse(await request.json());
    const db = await getDb();

    const [updated] = await db
      .update(contactMessages)
      .set({ status: parsed.status })
      .where(eq(contactMessages.id, parsed.id))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }
    return NextResponse.json({ message: updated });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "messages:delete" });
    await verifyCsrfToken(request, session.csrfToken);
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id") ?? "";
    z.string().uuid().parse(id);

    const db = await getDb();
    const [deleted] = await db
      .delete(contactMessages)
      .where(eq(contactMessages.id, id))
      .returning({ id: contactMessages.id, email: contactMessages.email });
    if (!deleted) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 });
    }

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "message.delete",
      entityType: "contact_message",
      entityId: id,
      summary: `Deleted contact message from ${deleted.email}`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
