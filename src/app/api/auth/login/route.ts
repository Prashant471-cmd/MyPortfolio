import { NextResponse } from "next/server";
import { z } from "zod";
import {
  authenticateWithPassword,
  buildSessionCookieHeader,
  getClientIp,
} from "@/lib/auth";
import { verifySameOrigin } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  try {
    verifySameOrigin(request);
    const ip = getClientIp(request);
    const ipLimit = await checkRateLimit(`login:ip:${ip}`, 15, 15 * 60);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait and try again." },
        { status: 429 }
      );
    }

    const body = loginSchema.parse(await request.json());
    const emailLimit = await checkRateLimit(
      `login:email:${body.email.toLowerCase()}`,
      10,
      15 * 60
    );
    if (!emailLimit.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait and try again." },
        { status: 429 }
      );
    }

    const result = await authenticateWithPassword({
      email: body.email,
      password: body.password,
      ip,
      userAgent: request.headers.get("user-agent") ?? "",
    });

    const response = NextResponse.json({
      user: result.user,
      nextStep: result.nextStep,
      csrfToken: result.session.csrfToken,
    });
    response.headers.set(
      "Set-Cookie",
      buildSessionCookieHeader(result.session.rawToken, result.session.expiresAt)
    );
    return response;
  } catch (err) {
    return handleApiError(err);
  }
}
