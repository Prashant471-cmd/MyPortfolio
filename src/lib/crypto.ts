import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

let devFallbackSecret: string | null = null;

export function getAuthSecret(): string {
  const raw = process.env.BETTER_AUTH_SECRET?.trim();
  if (raw && raw.length >= 32) return raw;
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "BETTER_AUTH_SECRET must be set to at least 32 characters in production."
    );
  }
  if (!devFallbackSecret) {
    // Ephemeral process secret in local dev/test only (never committed, warns once)
    devFallbackSecret = randomBytes(32).toString("base64");
    console.warn(
      "[security] BETTER_AUTH_SECRET missing or <32 chars; using ephemeral dev secret."
    );
  }
  return devFallbackSecret;
}

function deriveKey(purpose: string): Buffer {
  return createHash("sha256")
    .update(`${getAuthSecret()}:${purpose}`)
    .digest();
}

export function generateOpaqueToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

export function sha256Hex(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function hashIp(ip: string): string {
  if (!ip) return "";
  return createHash("sha256")
    .update(`${getAuthSecret()}:ip:${ip}`)
    .digest("hex")
    .slice(0, 24);
}

export function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function encryptSecret(plaintext: string): string {
  const key = deriveKey("totp-aes-256-gcm");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function decryptSecret(payload: string): string {
  const parts = payload.split(".");
  if (parts.length !== 3) {
    throw new Error("Invalid encrypted secret format.");
  }
  const [ivB64, tagB64, dataB64] = parts;
  const key = deriveKey("totp-aes-256-gcm");
  const iv = Buffer.from(ivB64, "base64url");
  const tag = Buffer.from(tagB64, "base64url");
  const data = Buffer.from(dataB64, "base64url");
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

export function generateBackupCodes(count = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    const raw = randomBytes(5).toString("hex").toUpperCase();
    codes.push(`${raw.slice(0, 5)}-${raw.slice(5, 10)}`);
  }
  return codes;
}

export function hashBackupCode(code: string): string {
  const normalized = code.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  return createHash("sha256")
    .update(`${getAuthSecret()}:backup:${normalized}`)
    .digest("hex");
}
