import { NextResponse } from "next/server";
import { z } from "zod";
import { getStringEnv } from "@/lib/cf-env";
import { createPasswordResetToken, getClientIp } from "@/lib/auth";
import { recordAuditEvent } from "@/lib/audit";
import { verifySameOrigin } from "@/lib/csrf";
import { sendEmail } from "@/lib/email";
import { handleApiError } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().trim().email().max(160),
});

export async function POST(request: Request) {
  try {
    verifySameOrigin(request);
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`reset:ip:${ip}`, 5, 15 * 60);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many reset requests. Try again later." },
        { status: 429 }
      );
    }

    const body = schema.parse(await request.json());
    const created = await createPasswordResetToken(body.email);

    // Always return the same generic message to prevent email enumeration
    if (created) {
      const siteUrl = getStringEnv("NEXT_PUBLIC_SITE_URL") || "http://localhost:3001";
      const resetUrl = `${siteUrl}/admin/reset-password?token=${encodeURIComponent(created.rawToken)}`;
      await sendEmail({
        to: created.userEmail,
        subject: "Password reset — Prashant Portfolio Admin",
        text: `Use this single-use link within 15 minutes to reset your password:\n\n${resetUrl}\n\nIf you did not request this, ignore this email.`,
      });
      await recordAuditEvent({
        actorUserId: created.userId,
        actorEmail: created.userEmail,
        action: "auth.password.reset_requested",
        summary: "Password reset email issued (15 min expiry)",
        ip,
        userAgent: request.headers.get("user-agent") ?? "",
      });
    }

    return NextResponse.json({
      ok: true,
      message: "If an account exists for that email, a password reset link has been sent.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
