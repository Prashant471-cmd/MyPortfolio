import { createHmac } from "node:crypto";
import { getAuthSecret, safeEqualHex } from "./crypto";

function getPreviewSecret(): string {
  const raw = process.env.PREVIEW_SECRET?.trim();
  if (raw && raw.length >= 32) return raw;
  return `${getAuthSecret()}:preview`;
}

export function signPreviewToken(params: {
  entityType: "page" | "case_study";
  slug: string;
  ttlSeconds?: number;
}): string {
  const exp = Math.floor(Date.now() / 1000) + (params.ttlSeconds ?? 300);
  const payload = Buffer.from(
    JSON.stringify({ t: params.entityType, s: params.slug, exp })
  ).toString("base64url");
  const sig = createHmac("sha256", getPreviewSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyPreviewToken(
  token: string | null | undefined
): { entityType: "page" | "case_study"; slug: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = createHmac("sha256", getPreviewSecret())
    .update(payload)
    .digest("base64url");
  if (!safeEqualHex(sig, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      t: "page" | "case_study";
      s: string;
      exp: number;
    };
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    if (parsed.t !== "page" && parsed.t !== "case_study") return null;
    if (typeof parsed.s !== "string") return null;
    return { entityType: parsed.t, slug: parsed.s };
  } catch {
    return null;
  }
}
