import { getStringEnv } from "./cf-env";

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp?: string
): Promise<{ ok: boolean; error?: string }> {
  const secret = getStringEnv("TURNSTILE_SECRET_KEY");
  if (!secret) {
    // Turnstile not configured yet — honeypot + DB rate limit still protect the form
    return { ok: true };
  }
  if (!token) {
    return { ok: false, error: "Please complete the spam verification challenge." };
  }
  try {
    const body = new URLSearchParams({
      secret,
      response: token,
      ...(remoteIp ? { remoteip: remoteIp } : {}),
    });
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!res.ok) return { ok: false, error: "Spam verification unavailable." };
    const data = (await res.json()) as { success?: boolean };
    return data.success ? { ok: true } : { ok: false, error: "Spam verification failed." };
  } catch {
    return { ok: false, error: "Could not verify spam challenge." };
  }
}
