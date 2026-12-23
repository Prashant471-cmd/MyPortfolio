import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { contactMessages } from "@/db/schema";
import { getClientIp } from "@/lib/auth";
import { getStringEnv } from "@/lib/cf-env";
import { hashIp } from "@/lib/crypto";
import { sendEmail } from "@/lib/email";
import { handleApiError } from "@/lib/http";
import { checkRateLimit } from "@/lib/rate-limit";
import { stripAllHtml } from "@/lib/sanitize-html";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { contactMessageInputSchema } from "@/lib/validators/blocks";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`contact:${ip}`, 5, 10 * 60);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many messages sent. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const parsed = contactMessageInputSchema.parse(await request.json());

    // Honeypot triggered: silently accept so bots don't adapt
    if (parsed.website && parsed.website.trim().length > 0) {
      return NextResponse.json({ ok: true, id: "accepted" });
    }

    const turnstile = await verifyTurnstileToken(parsed.turnstileToken, ip);
    if (!turnstile.ok) {
      return NextResponse.json(
        { error: turnstile.error || "Spam check failed." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const cleanName = stripAllHtml(parsed.name);
    const cleanSubject = stripAllHtml(parsed.subject);
    const cleanBody = stripAllHtml(parsed.body);

    const [created] = await db
      .insert(contactMessages)
      .values({
        name: cleanName,
        email: parsed.email.toLowerCase(),
        subject: cleanSubject,
        body: cleanBody,
        status: "unread",
        spamScore: 0,
        ipHash: await hashIp(ip),
        createdAt: new Date(),
      })
      .returning({ id: contactMessages.id });

    const notifyTo = getStringEnv("CONTACT_NOTIFY_TO") || "deujaprashant21@gmail.com";
    await sendEmail({
      to: notifyTo,
      subject: `[Portfolio] New message from ${cleanName}${cleanSubject ? ` — ${cleanSubject}` : ""}`,
      text: `From: ${cleanName} <${parsed.email}>\n\n${cleanBody}`,
    });

    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
