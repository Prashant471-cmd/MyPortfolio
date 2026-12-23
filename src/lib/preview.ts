import { getStringEnv } from "./cf-env";
import {
  base64UrlToBytes,
  bytesToBase64Url,
  getAuthSecret,
  hmacSha256Base64Url,
  safeEqualString,
} from "./crypto";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function getPreviewSecret(): string {
  const raw = getStringEnv("PREVIEW_SECRET");
  if (raw && raw.length >= 32) return raw;
  return `${getAuthSecret()}:preview`;
}

export async function signPreviewToken(params: {
  entityType: "page" | "case_study";
  slug: string;
  ttlSeconds?: number;
}): Promise<string> {
  const exp = Math.floor(Date.now() / 1000) + (params.ttlSeconds ?? 300);
  const payload = bytesToBase64Url(
    encoder.encode(JSON.stringify({ t: params.entityType, s: params.slug, exp }))
  );
  const sig = await hmacSha256Base64Url(getPreviewSecret(), payload);
  return `${payload}.${sig}`;
}

export async function verifyPreviewToken(
  token: string | null | undefined
): Promise<{ entityType: "page" | "case_study"; slug: string } | null> {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = await hmacSha256Base64Url(getPreviewSecret(), payload);
  if (!(await safeEqualString(sig, expected))) return null;
  try {
    const parsed = JSON.parse(decoder.decode(base64UrlToBytes(payload))) as {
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
