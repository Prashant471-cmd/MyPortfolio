import { NextResponse } from "next/server";
import { z } from "zod";
import { getClientIp, resetPasswordWithToken } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";

const schema = z.object({
  token: z.string().trim().min(20).max(200),
  password: z.string().min(12).max(200),
});

export async function POST(request: Request) {
  try {
    verifySameOrigin(request);
    const body = schema.parse(await request.json());
    const ok = await resetPasswordWithToken({
      rawToken: body.token,
      newPassword: body.password,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });
    if (!ok) {
      return NextResponse.json(
        { error: "Reset link is invalid or has expired." },
        { status: 400 }
      );
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && /Password must/.test(err.message)) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return handleApiError(err);
  }
}
