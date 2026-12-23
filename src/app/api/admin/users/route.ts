import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { getClientIp, hashPassword, isStrongPassword, requireAdminSession } from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";

const createUserSchema = z.object({
  email: z.string().trim().email().max(160),
  name: z.string().trim().min(2).max(120),
  password: z.string().min(12).max(200),
  role: z.enum(["owner", "editor"]).default("editor"),
});

export async function GET(request: Request) {
  try {
    await requireAdminSession({ request, action: "users:manage" });
    const db = await getDb();
    const list = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
        twoFactorEnabled: users.twoFactorEnabled,
        createdAt: users.createdAt,
      })
      .from(users);
    return NextResponse.json({ users: list });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "users:manage" });
    await verifyCsrfToken(request, session.csrfToken);

    const parsed = createUserSchema.parse(await request.json());
    const check = isStrongPassword(parsed.password);
    if (!check.ok) {
      return NextResponse.json({ error: check.reason }, { status: 400 });
    }

    const db = await getDb();
    const [created] = await db
      .insert(users)
      .values({
        email: parsed.email.toLowerCase(),
        name: parsed.name,
        passwordHash: await hashPassword(parsed.password),
        role: parsed.role,
        twoFactorEnabled: false,
        mustEnroll2fa: true,
      })
      .returning({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
        twoFactorEnabled: users.twoFactorEnabled,
      });

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "user.create",
      entityType: "user",
      entityId: created.id,
      summary: `Created ${created.role} account ${created.email}`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "users:manage" });
    await verifyCsrfToken(request, session.csrfToken);
    const { searchParams } = new URL(request.url);
    const id = z.string().uuid().parse(searchParams.get("id") ?? "");

    if (id === session.userId) {
      return NextResponse.json(
        { error: "You cannot delete your own active owner account." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const [deleted] = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning({ id: users.id, email: users.email });
    if (!deleted) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "user.delete",
      entityType: "user",
      entityId: id,
      summary: `Removed account ${deleted.email}`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
