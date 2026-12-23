import { getStringEnv, isProductionRuntime } from "./cf-env";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

let devFallbackSecret: string | null = null;

export const PBKDF2_ITERATIONS = 100_000; // Cloudflare Workers Web Crypto max limit
const PBKDF2_KEY_BYTES = 32;
const PBKDF2_SALT_BYTES = 16;

export function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function base64UrlToBytes(b64url: string): Uint8Array<ArrayBuffer> {
  const normalized = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  const binary = atob(normalized + pad);
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

function bytesToHex(bytes: Uint8Array): string {
  let hex = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(new ArrayBuffer(bytes.byteLength));
  copy.set(bytes);
  return copy.buffer;
}

export function getAuthSecret(): string {
  const raw = getStringEnv("BETTER_AUTH_SECRET");
  if (raw && raw.length >= 32) return raw;
  if (isProductionRuntime()) {
    throw new Error(
      "BETTER_AUTH_SECRET must be set to at least 32 characters in production."
    );
  }
  if (!devFallbackSecret) {
    const rnd = new Uint8Array(32);
    crypto.getRandomValues(rnd);
    devFallbackSecret = bytesToBase64Url(rnd);
    console.warn(
      "[security] BETTER_AUTH_SECRET missing or <32 chars; using ephemeral dev secret."
    );
  }
  return devFallbackSecret;
}

export function generateOpaqueToken(bytes = 32): string {
  const out = new Uint8Array(bytes);
  crypto.getRandomValues(out);
  return bytesToBase64Url(out);
}

export async function sha256Bytes(value: string): Promise<Uint8Array<ArrayBuffer>> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return new Uint8Array(digest);
}

export async function sha256Hex(value: string): Promise<string> {
  return bytesToHex(await sha256Bytes(value));
}

export async function hashIp(ip: string): Promise<string> {
  if (!ip) return "";
  return (await sha256Hex(`${getAuthSecret()}:ip:${ip}`)).slice(0, 24);
}

export async function hmacSha256Base64Url(secret: string, data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return bytesToBase64Url(new Uint8Array(sig));
}

/**
 * Constant-time string equality check using fixed-length SHA-256 digests so
 * neither content nor string length leaks through timing differences.
 */
export async function safeEqualString(a: string, b: string): Promise<boolean> {
  const [hashA, hashB] = await Promise.all([sha256Bytes(a), sha256Bytes(b)]);
  return constantTimeEqualBytes(hashA, hashB);
}

function constantTimeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.byteLength !== b.byteLength) return false;
  let diff = 0;
  for (let i = 0; i < a.byteLength; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function deriveAesKey(purpose: string): Promise<CryptoKey> {
  const raw = await sha256Bytes(`${getAuthSecret()}:${purpose}`);
  return crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, [
    "encrypt",
    "decrypt",
  ]);
}

export async function encryptSecret(plaintext: string): Promise<string> {
  const key = await deriveAesKey("totp-aes-256-gcm");
  const iv = new Uint8Array(new ArrayBuffer(12));
  crypto.getRandomValues(iv);
  const encrypted = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv, tagLength: 128 },
      key,
      encoder.encode(plaintext)
    )
  );
  // Web Crypto appends the 16-byte GCM auth tag at the end of ciphertext
  const ciphertext = encrypted.slice(0, encrypted.byteLength - 16);
  const tag = encrypted.slice(encrypted.byteLength - 16);
  return `${bytesToBase64Url(iv)}.${bytesToBase64Url(tag)}.${bytesToBase64Url(ciphertext)}`;
}

export async function decryptSecret(payload: string): Promise<string> {
  const parts = payload.split(".");
  if (parts.length !== 3) {
    throw new Error("Invalid encrypted secret format.");
  }
  const [ivB64, tagB64, dataB64] = parts;
  const key = await deriveAesKey("totp-aes-256-gcm");
  const iv = base64UrlToBytes(ivB64);
  const tag = base64UrlToBytes(tagB64);
  const data = base64UrlToBytes(dataB64);
  const combined = new Uint8Array(new ArrayBuffer(data.byteLength + tag.byteLength));
  combined.set(data, 0);
  combined.set(tag, data.byteLength);

  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv, tagLength: 128 },
    key,
    combined
  );
  return decoder.decode(decrypted);
}

/**
 * Versioned PBKDF2-SHA256 password hashing compatible with Cloudflare Workers
 * Web Crypto (100,000 iterations cap in workerd).
 */
export async function hashPasswordPbkdf2(password: string): Promise<string> {
  const salt = new Uint8Array(new ArrayBuffer(PBKDF2_SALT_BYTES));
  crypto.getRandomValues(salt);
  const derived = await derivePbkdf2(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$sha256$${PBKDF2_ITERATIONS}$${bytesToBase64Url(salt)}$${bytesToBase64Url(derived)}`;
}

export async function verifyPasswordPbkdf2(storedHash: string, password: string): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 5 || parts[0] !== "pbkdf2" || parts[1] !== "sha256") {
    return false;
  }
  const iterations = Number(parts[2]);
  if (!Number.isInteger(iterations) || iterations < 10_000 || iterations > PBKDF2_ITERATIONS) {
    return false;
  }
  try {
    const salt = base64UrlToBytes(parts[3]);
    const expected = base64UrlToBytes(parts[4]);
    const actual = await derivePbkdf2(password, salt, iterations);
    return constantTimeEqualBytes(expected, actual);
  } catch {
    return false;
  }
}

async function derivePbkdf2(
  password: string,
  salt: Uint8Array,
  iterations: number
): Promise<Uint8Array<ArrayBuffer>> {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt: toArrayBuffer(salt),
      iterations,
    },
    baseKey,
    PBKDF2_KEY_BYTES * 8
  );
  return new Uint8Array(bits);
}

export function generateBackupCodes(count = 8): string[] {
  const codes: string[] = [];
  for (let i = 0; i < count; i++) {
    const buf = new Uint8Array(5);
    crypto.getRandomValues(buf);
    const raw = bytesToHex(buf).toUpperCase();
    codes.push(`${raw.slice(0, 5)}-${raw.slice(5, 10)}`);
  }
  return codes;
}

export async function hashBackupCode(code: string): Promise<string> {
  const normalized = code.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  return sha256Hex(`${getAuthSecret()}:backup:${normalized}`);
}
