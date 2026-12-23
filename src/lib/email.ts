import { Resend } from "resend";
import { getStringEnv, isProductionRuntime } from "./cf-env";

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

export async function sendEmail(
  email: OutgoingEmail
): Promise<{ delivered: boolean; mode: "resend" | "dev" | "test" }> {
  if (getStringEnv("NODE_ENV") === "test") {
    globalMailbox.__testMailbox = [...(globalMailbox.__testMailbox ?? []), email];
    return { delivered: true, mode: "test" };
  }

  const apiKey = getStringEnv("RESEND_API_KEY");
  const from = getStringEnv("EMAIL_FROM") || "portfolio@prashantdeuja.com.np";

  if (!apiKey) {
    if (!isProductionRuntime()) {
      console.info(`[email:dev] To=${email.to} Subject="${email.subject}"`);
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
