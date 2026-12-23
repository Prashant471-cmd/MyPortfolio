import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { webcrypto } from "node:crypto";

// Uses Web Crypto PBKDF2-SHA256 at 100,000 iterations (matches Cloudflare Workers runtime)
const ITERATIONS = 100_000;
const KEY_BYTES = 32;
const SALT_BYTES = 16;

function b64url(bytes: Uint8Array): string {
  return Buffer.from(bytes)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function sqlVal(v: string): string {
  return `'${v.replace(/'/g, "''")}'`;
}

async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(SALT_BYTES);
  webcrypto.getRandomValues(salt);
  const key = await webcrypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await webcrypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS },
    key,
    KEY_BYTES * 8
  );
  return `pbkdf2$sha256$${ITERATIONS}$${b64url(salt)}$${b64url(new Uint8Array(bits))}`;
}

async function main() {
  const email = (process.env.OWNER_EMAIL ?? "").trim().toLowerCase();
  const name = (process.env.OWNER_NAME ?? "Prashant Deuja").trim();
  const password = process.env.OWNER_PASSWORD ?? "";

  if (!email || !email.includes("@")) {
    throw new Error("Set OWNER_EMAIL environment variable.");
  }
  if (password.length < 12 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    throw new Error("OWNER_PASSWORD must be 12+ chars with uppercase, lowercase, and a number.");
  }

  const id = webcrypto.randomUUID();
  const passwordHash = await hashPassword(password);
  const now = Date.now();

  const sql = `INSERT INTO users (id, email, name, password_hash, role, two_factor_enabled, must_enroll_2fa, failed_login_count, locked_until, created_at, updated_at)
VALUES (${sqlVal(id)}, ${sqlVal(email)}, ${sqlVal(name)}, ${sqlVal(passwordHash)}, 'owner', 0, 1, 0, NULL, ${now}, ${now})
ON CONFLICT(email) DO UPDATE SET name = excluded.name, password_hash = excluded.password_hash, role = 'owner', updated_at = excluded.updated_at;
`;

  const outDir = path.resolve(process.cwd(), ".local-data");
  mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "create-owner.sql");
  writeFileSync(outPath, sql, { encoding: "utf8", mode: 0o600 });
  console.log(`[create-owner] Wrote gitignored SQL to .local-data/create-owner.sql for ${email}.`);
  console.log("[create-owner] Apply it via Cloudflare Dashboard (D1 → portfolio-db → Console) or pipe its contents to:");
  console.log('  npx cf d1 raw 4f8f4ddf-0e6e-431f-bba0-a0a1fd0b4b79 --sql "<paste SQL>"');
  console.log("[create-owner] Then immediately delete .local-data/create-owner.sql and unset OWNER_PASSWORD.");
}

main().catch((err) => {
  console.error("[create-owner] Failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
