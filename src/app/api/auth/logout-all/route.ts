import { NextResponse } from "next/server";
import {
  buildClearSessionCookieHeader,
  getClientIp,
  requireAdminSession,
  revokeAllUserSessions,
} from "@/lib/auth";
import { recordAuditEvent } from "@/lib/audit";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession({ request });
    await verifyCsrfToken(request, session.csrfToken);
    const revokedCount = await revokeAllUserSessions(session.userId);

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "auth.logout_all",
      summary: `Revoked all ${revokedCount} active session(s)`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    const response = NextResponse.json({ ok: true, revokedCount });
    response.headers.set("Set-Cookie", buildClearSessionCookieHeader());
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
