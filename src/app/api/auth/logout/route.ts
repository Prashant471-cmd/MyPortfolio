import { NextResponse } from "next/server";
import {
  buildClearSessionCookieHeader,
  getClientIp,
  requireAdminSession,
  revokeSession,
} from "@/lib/auth";
import { recordAuditEvent } from "@/lib/audit";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession({ request, allowPending2fa: true });
    await verifyCsrfToken(request, session.csrfToken);
    await revokeSession(session.sessionId);

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "auth.logout",
      summary: "Signed out current session",
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    const response = NextResponse.json({ ok: true });
    response.headers.set("Set-Cookie", buildClearSessionCookieHeader());
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
