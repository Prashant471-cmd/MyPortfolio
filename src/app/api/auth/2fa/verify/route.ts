import { NextResponse } from "next/server";
import { z } from "zod";
import { getClientIp, requireAdminSession, verifyTotpOrBackupCode } from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";

const verifySchema = z.object({
  code: z.string().trim().min(6).max(20),
});

export async function POST(request: Request) {
  try {
    const session = await requireAdminSession({ request, allowPending2fa: true });
    await verifyCsrfToken(request, session.csrfToken);

    const limit = await checkRateLimit(`totp:${session.userId}`, 8, 5 * 60);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many 2FA attempts. Wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = verifySchema.parse(await request.json());
    const result = await verifyTotpOrBackupCode({
      session,
      code: body.code,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    return NextResponse.json({
      ok: true,
      usedBackupCode: result.usedBackupCode,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
