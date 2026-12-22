import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { handleApiError } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const session = await requireAdminSession({ request, allowPending2fa: true });
    return NextResponse.json({
      user: {
        id: session.userId,
        email: session.email,
        name: session.name,
        role: session.role,
        twoFactorEnabled: session.twoFactorEnabled,
        mustEnroll2fa: session.mustEnroll2fa,
        twoFactorVerified: session.twoFactorVerified,
      },
      csrfToken: session.csrfToken,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
