import { NextResponse } from "next/server";
import { z } from "zod";
import {
  beginTotpEnrollment,
  confirmTotpEnrollment,
  getClientIp,
  requireAdminSession,
} from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";

const confirmSchema = z.object({
  code: z.string().trim().min(6).max(16),
});

export async function GET(request: Request) {
  try {
    const session = await requireAdminSession({ request, allowPending2fa: true });
    if (session.twoFactorEnabled && !session.mustEnroll2fa) {
      return NextResponse.json(
        { error: "2FA is already enabled on this account." },
        { status: 400 }
      );
    }
    const enrollment = await beginTotpEnrollment(session);
    return NextResponse.json({
      ...enrollment,
      csrfToken: session.csrfToken,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession({ request, allowPending2fa: true });
    await verifyCsrfToken(request, session.csrfToken);
    const body = confirmSchema.parse(await request.json());

    const result = await confirmTotpEnrollment({
      session,
      code: body.code,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    return NextResponse.json({
      ok: true,
      backupCodes: result.backupCodes,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
