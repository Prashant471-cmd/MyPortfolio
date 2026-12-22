import { Resend } from "resend";

export interface OutgoingEmail {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

const globalMailbox = globalThis as unknown as { __testMailbox?: OutgoingEmail[] };

export function getTestMailbox(): OutgoingEmail[] {
  return globalMailbox.__testMailbox ?? [];
}

export function clearTestMailbox(): void {
  globalMailbox.__testMailbox = [];
}

export async function sendEmail(email: OutgoingEmail): Promise<{ delivered: boolean; mode: "resend" | "dev" | "test" }> {
  if (process.env.NODE_ENV === "test") {
    globalMailbox.__testMailbox = [...(globalMailbox.__testMailbox ?? []), email];
    return { delivered: true, mode: "test" };
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim() || "portfolio@prashantdeuja.com.np";

  if (!apiKey) {
    // Safe dev fallback: print metadata without exposing secret tokens in production
    if (process.env.NODE_ENV !== "production") {
      console.info(`[email:dev] To=${email.to} Subject="${email.subject}"`);
      console.info(`[email:dev] Body: ${email.text}`);
    } else {
      console.warn("[email] RESEND_API_KEY is not configured; notification skipped.");
    }
    return { delivered: false, mode: "dev" };
  }

  const resend = new Resend(apiKey);
  await resend.emails.send({
    from,
    to: email.to,
    subject: email.subject,
    text: email.text,
    ...(email.html ? { html: email.html } : {}),
  });
  return { delivered: true, mode: "resend" };
}
