import { cookies } from "next/headers";
import { and, eq, gt, isNull, ne, sql } from "drizzle-orm";
import * as OTPAuth from "otpauth";
import QRCode from "qrcode";
import { getDb } from "@/db";
import { passwordResetTokens, sessions, twoFactor, users } from "@/db/schema";
import { isProductionRuntime } from "./cf-env";
import {
  decryptSecret,
  encryptSecret,
  generateBackupCodes,
  generateOpaqueToken,
  hashBackupCode,
  hashIp,
  hashPasswordPbkdf2,
  safeEqualString,
  sha256Hex,
  verifyPasswordPbkdf2,
} from "./crypto";
import { recordAuditEvent } from "./audit";
import { assertCanPerform, type AdminAction, type Role } from "./rbac";

export const SESSION_COOKIE_NAME = "pd_session";
const SESSION_MAX_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days absolute
const SESSION_IDLE_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours idle
const RESET_TTL_MS = 15 * 60 * 1000; // 15 minutes
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_MINUTES = 15;

// Valid-format dummy PBKDF2-SHA256 100k hash for unknown-email timing equalization
const DUMMY_PBKDF2_HASH =
  "pbkdf2$sha256$100000$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

export interface AuthenticatedSession {
  sessionId: string;
  userId: string;
  email: string;
  name: string;
  role: Role;
  twoFactorEnabled: boolean;
  mustEnroll2fa: boolean;
  twoFactorVerified: boolean;
  csrfToken: string;
  expiresAt: Date;
}

export class AuthError extends Error {
  constructor(
    public readonly code:
      | "UNAUTHORIZED"
      | "MFA_REQUIRED"
      | "MFA_ENROLL_REQUIRED"
      | "ACCOUNT_LOCKED"
      | "INVALID_CREDENTIALS"
      | "INVALID_TOTP"
      | "FORBIDDEN",
    message: string,
    public readonly status: number
  ) {
    super(message);
  }
}

export async function hashPassword(password: string): Promise<string> {
  return hashPasswordPbkdf2(password);
}

export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  return verifyPasswordPbkdf2(hash, password);
}

export function isStrongPassword(password: string): { ok: boolean; reason?: string } {
  if (password.length < 12) {
    return { ok: false, reason: "Password must be at least 12 characters." };
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return {
      ok: false,
      reason: "Password must include uppercase, lowercase, and a number.",
    };
  }
  return { ok: true };
}

export function getClientIp(req?: Request | null): string {
  if (!req) return "unknown";
  const cfIp = req.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

export async function createSession(params: {
  userId: string;
  twoFactorVerified: boolean;
  ip?: string;
  userAgent?: string;
}): Promise<{ rawToken: string; csrfToken: string; expiresAt: Date; sessionId: string }> {
  const db = await getDb();
  const rawToken = generateOpaqueToken(32);
  const csrfToken = generateOpaqueToken(24);
  const tokenHash = await sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_MAX_TTL_MS);
  const now = new Date();

  const [created] = await db
    .insert(sessions)
    .values({
      userId: params.userId,
      tokenHash,
      twoFactorVerified: params.twoFactorVerified,
      csrfToken,
      ipHash: await hashIp(params.ip ?? ""),
      userAgent: (params.userAgent ?? "").slice(0, 240),
      expiresAt,
      lastActiveAt: now,
      createdAt: now,
    })
    .returning({ id: sessions.id });

  return { rawToken, csrfToken, expiresAt, sessionId: created.id };
}

export function buildSessionCookieHeader(rawToken: string, expiresAt: Date): string {
  const secure = isProductionRuntime();
  const parts = [
    `${SESSION_COOKIE_NAME}=${rawToken}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Expires=${expiresAt.toUTCString()}`,
    `Max-Age=${Math.floor((expiresAt.getTime() - Date.now()) / 1000)}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function buildClearSessionCookieHeader(): string {
  const secure = isProductionRuntime();
  return [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
    "Expires=Thu, 01 Jan 1970 00:00:00 GMT",
    ...(secure ? ["Secure"] : []),
  ].join("; ");
}

export function readCookieFromHeader(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) return rest.join("=").trim() || null;
  }
  return null;
}

export async function getSessionFromToken(
  rawToken: string | null | undefined
): Promise<AuthenticatedSession | null> {
  if (!rawToken || rawToken.length < 20) return null;
  const db = await getDb();
  const tokenHash = await sha256Hex(rawToken);
  const now = new Date();
  const idleCutoff = new Date(now.getTime() - SESSION_IDLE_TTL_MS);

  const rows = await db
    .select({
      sessionId: sessions.id,
      userId: sessions.userId,
      twoFactorVerified: sessions.twoFactorVerified,
      csrfToken: sessions.csrfToken,
      expiresAt: sessions.expiresAt,
      lastActiveAt: sessions.lastActiveAt,
      email: users.email,
      name: users.name,
      role: users.role,
      twoFactorEnabled: users.twoFactorEnabled,
      mustEnroll2fa: users.mustEnroll2fa,
    })
    .from(sessions)
    .innerJoin(users, eq(sessions.userId, users.id))
    .where(
      and(
        eq(sessions.tokenHash, tokenHash),
        isNull(sessions.revokedAt),
        gt(sessions.expiresAt, now)
      )
    )
    .limit(1);

  const row = rows[0];
  if (!row) return null;

  if (row.lastActiveAt < idleCutoff) {
    await db
      .update(sessions)
      .set({ revokedAt: now })
      .where(eq(sessions.id, row.sessionId));
    return null;
  }

  if (now.getTime() - row.lastActiveAt.getTime() > 5 * 60 * 1000) {
    await db
      .update(sessions)
      .set({ lastActiveAt: now })
      .where(eq(sessions.id, row.sessionId));
  }

  return {
    sessionId: row.sessionId,
    userId: row.userId,
    email: row.email,
    name: row.name,
    role: row.role,
    twoFactorEnabled: row.twoFactorEnabled,
    mustEnroll2fa: row.mustEnroll2fa,
    twoFactorVerified: row.twoFactorVerified,
    csrfToken: row.csrfToken,
    expiresAt: row.expiresAt,
  };
}

export async function getServerSession(): Promise<AuthenticatedSession | null> {
  const store = await cookies();
  return getSessionFromToken(store.get(SESSION_COOKIE_NAME)?.value);
}

export async function requireAdminSession(options: {
  request?: Request;
  allowPending2fa?: boolean;
  action?: AdminAction;
} = {}): Promise<AuthenticatedSession> {
  const token = options.request
    ? readCookieFromHeader(options.request.headers.get("cookie"), SESSION_COOKIE_NAME)
    : (await cookies()).get(SESSION_COOKIE_NAME)?.value;

  const session = await getSessionFromToken(token);
  if (!session) {
    throw new AuthError("UNAUTHORIZED", "Authentication required.", 401);
  }

  if (!options.allowPending2fa) {
    if (!session.twoFactorEnabled || session.mustEnroll2fa) {
      throw new AuthError(
        "MFA_ENROLL_REQUIRED",
        "Two-factor authentication setup is required before accessing the admin panel.",
        403
      );
    }
    if (!session.twoFactorVerified) {
      throw new AuthError(
        "MFA_REQUIRED",
        "Please complete two-factor verification.",
        403
      );
    }
  }

  if (options.action) {
    assertCanPerform(session.role, options.action);
  }

  return session;
}

export async function authenticateWithPassword(params: {
  email: string;
  password: string;
  ip?: string;
  userAgent?: string;
}) {
  const db = await getDb();
  const normalizedEmail = params.email.trim().toLowerCase();
  const now = new Date();

  const found = await db
    .select()
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  const user = found[0];
  if (!user) {
    await verifyPasswordPbkdf2(DUMMY_PBKDF2_HASH, params.password);
    await recordAuditEvent({
      actorEmail: normalizedEmail,
      action: "auth.login.fail",
      summary: "Failed login attempt (unknown email)",
      ip: params.ip,
      userAgent: params.userAgent,
    });
    throw new AuthError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
  }

  if (user.lockedUntil && user.lockedUntil > now) {
    await recordAuditEvent({
      actorUserId: user.id,
      actorEmail: user.email,
      action: "auth.login.blocked_locked",
      summary: "Login blocked because account is temporarily locked",
      ip: params.ip,
      userAgent: params.userAgent,
    });
    throw new AuthError(
      "ACCOUNT_LOCKED",
      `Too many failed attempts. Try again after ${user.lockedUntil.toISOString()}.`,
      423
    );
  }

  const valid = await verifyPassword(user.passwordHash, params.password);
  if (!valid) {
    const nextCount = user.failedLoginCount + 1;
    const shouldLock = nextCount >= MAX_FAILED_ATTEMPTS;
    const lockedUntil = shouldLock
      ? new Date(now.getTime() + LOCKOUT_MINUTES * 60 * 1000)
      : null;

    await db
      .update(users)
      .set({
        failedLoginCount: shouldLock ? 0 : nextCount,
        lockedUntil,
        updatedAt: now,
      })
      .where(eq(users.id, user.id));

    await recordAuditEvent({
      actorUserId: user.id,
      actorEmail: user.email,
      action: shouldLock ? "auth.lockout" : "auth.login.fail",
      summary: shouldLock
        ? `Account locked for ${LOCKOUT_MINUTES} min after ${MAX_FAILED_ATTEMPTS} failed attempts`
        : `Failed password attempt (${nextCount}/${MAX_FAILED_ATTEMPTS})`,
      ip: params.ip,
      userAgent: params.userAgent,
    });

    if (shouldLock) {
      throw new AuthError(
        "ACCOUNT_LOCKED",
        `Account temporarily locked for ${LOCKOUT_MINUTES} minutes due to repeated failed attempts.`,
        423
      );
    }
    throw new AuthError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
  }

  if (user.failedLoginCount > 0 || user.lockedUntil) {
    await db
      .update(users)
      .set({ failedLoginCount: 0, lockedUntil: null, updatedAt: now })
      .where(eq(users.id, user.id));
  }

  const session = await createSession({
    userId: user.id,
    twoFactorVerified: false,
    ip: params.ip,
    userAgent: params.userAgent,
  });

  await recordAuditEvent({
    actorUserId: user.id,
    actorEmail: user.email,
    action: "auth.password.ok",
    summary: "Password verified; awaiting 2FA verification or enrollment",
    ip: params.ip,
    userAgent: params.userAgent,
  });

  return {
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      twoFactorEnabled: user.twoFactorEnabled,
      mustEnroll2fa: user.mustEnroll2fa,
    },
    session,
    nextStep: !user.twoFactorEnabled || user.mustEnroll2fa ? "enroll-2fa" : "verify-2fa",
  };
}

export function buildTotpInstance(secretBase32: string, email: string): OTPAuth.TOTP {
  return new OTPAuth.TOTP({
    issuer: "Prashant Portfolio Admin",
    label: email,
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secretBase32),
  });
}

export async function beginTotpEnrollment(session: AuthenticatedSession) {
  const db = await getDb();
  const secret = new OTPAuth.Secret({ size: 20 });
  const base32 = secret.base32;
  const totp = buildTotpInstance(base32, session.email);
  const otpauthUri = totp.toString();
  // Pure SVG QR data URL avoids Node Canvas dependencies inside Cloudflare Workers
  const qrSvg = await QRCode.toString(otpauthUri, {
    type: "svg",
    width: 220,
    margin: 2,
    color: { dark: "#1d1d1f", light: "#ffffff" },
  });
  const qrDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qrSvg)}`;

  const secretEncrypted = await encryptSecret(base32);
  const now = new Date();

  await db
    .insert(twoFactor)
    .values({
      userId: session.userId,
      secretEncrypted,
      backupCodesHashed: [],
      verifiedAt: null,
      createdAt: now,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: twoFactor.userId,
      set: {
        secretEncrypted,
        backupCodesHashed: [],
        verifiedAt: null,
        updatedAt: now,
      },
    });

  return {
    secret: base32,
    otpauthUri,
    qrDataUrl,
  };
}

export async function confirmTotpEnrollment(params: {
  session: AuthenticatedSession;
  code: string;
  ip?: string;
  userAgent?: string;
}): Promise<{ backupCodes: string[] }> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(twoFactor)
    .where(eq(twoFactor.userId, params.session.userId))
    .limit(1);

  const row = rows[0];
  if (!row) {
    throw new AuthError("INVALID_TOTP", "No pending 2FA enrollment found.", 400);
  }

  const base32 = await decryptSecret(row.secretEncrypted);
  const totp = buildTotpInstance(base32, params.session.email);
  const delta = totp.validate({ token: params.code.replace(/\s+/g, ""), window: 1 });
  if (delta === null) {
    throw new AuthError("INVALID_TOTP", "Invalid authenticator code.", 400);
  }

  const backupCodes = generateBackupCodes(8);
  const backupCodesHashed = await Promise.all(backupCodes.map(hashBackupCode));
  const now = new Date();

  await db.batch([
    db
      .update(twoFactor)
      .set({ backupCodesHashed, verifiedAt: now, updatedAt: now })
      .where(eq(twoFactor.userId, params.session.userId)),
    db
      .update(users)
      .set({ twoFactorEnabled: true, mustEnroll2fa: false, updatedAt: now })
      .where(eq(users.id, params.session.userId)),
    db
      .update(sessions)
      .set({ twoFactorVerified: true, lastActiveAt: now })
      .where(eq(sessions.id, params.session.sessionId)),
  ]);

  await recordAuditEvent({
    actorUserId: params.session.userId,
    actorEmail: params.session.email,
    action: "auth.2fa.enrolled",
    summary: "Enrolled TOTP two-factor authentication",
    ip: params.ip,
    userAgent: params.userAgent,
  });

  return { backupCodes };
}

export async function verifyTotpOrBackupCode(params: {
  session: AuthenticatedSession;
  code: string;
  ip?: string;
  userAgent?: string;
}): Promise<{ usedBackupCode: boolean }> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(twoFactor)
    .where(eq(twoFactor.userId, params.session.userId))
    .limit(1);

  const row = rows[0];
  if (!row || !row.verifiedAt) {
    throw new AuthError("MFA_ENROLL_REQUIRED", "2FA is not enrolled yet.", 400);
  }

  const clean = params.code.trim().replace(/\s+/g, "");
  let matched = false;
  let usedBackupCode = false;

  if (/^\d{6}$/.test(clean)) {
    const base32 = await decryptSecret(row.secretEncrypted);
    const totp = buildTotpInstance(base32, params.session.email);
    matched = totp.validate({ token: clean, window: 1 }) !== null;
  } else {
    const candidateHash = await hashBackupCode(clean);
    const existing = row.backupCodesHashed ?? [];
    let hitIdx = -1;
    for (let i = 0; i < existing.length; i++) {
      if (await safeEqualString(existing[i], candidateHash)) {
        hitIdx = i;
        break;
      }
    }
    if (hitIdx >= 0) {
      matched = true;
      usedBackupCode = true;
      const remaining = existing.filter((_, i) => i !== hitIdx);
      await db
        .update(twoFactor)
        .set({ backupCodesHashed: remaining, updatedAt: new Date() })
        .where(eq(twoFactor.userId, params.session.userId));
    }
  }

  if (!matched) {
    await recordAuditEvent({
      actorUserId: params.session.userId,
      actorEmail: params.session.email,
      action: "auth.2fa.fail",
      summary: "Invalid 2FA verification code",
      ip: params.ip,
      userAgent: params.userAgent,
    });
    throw new AuthError("INVALID_TOTP", "Invalid verification or backup code.", 401);
  }

  await db
    .update(sessions)
    .set({ twoFactorVerified: true, lastActiveAt: new Date() })
    .where(eq(sessions.id, params.session.sessionId));

  await recordAuditEvent({
    actorUserId: params.session.userId,
    actorEmail: params.session.email,
    action: "auth.login.ok",
    summary: usedBackupCode
      ? "Completed 2FA login using a single-use backup code"
      : "Completed 2FA TOTP login",
    ip: params.ip,
    userAgent: params.userAgent,
  });

  return { usedBackupCode };
}

export async function revokeSession(sessionId: string): Promise<void> {
  const db = await getDb();
  await db
    .update(sessions)
    .set({ revokedAt: new Date() })
    .where(eq(sessions.id, sessionId));
}

export async function revokeAllUserSessions(
  userId: string,
  exceptSessionId?: string
): Promise<number> {
  const db = await getDb();
  const res = await db
    .update(sessions)
    .set({ revokedAt: new Date() })
    .where(
      exceptSessionId
        ? and(
            eq(sessions.userId, userId),
            isNull(sessions.revokedAt),
            ne(sessions.id, exceptSessionId)
          )
        : and(eq(sessions.userId, userId), isNull(sessions.revokedAt))
    )
    .returning({ id: sessions.id });
  return res.length;
}

export async function createPasswordResetToken(email: string): Promise<{
  rawToken: string;
  userEmail: string;
  userId: string;
} | null> {
  const db = await getDb();
  const found = await db
    .select({ id: users.id, email: users.email })
    .from(users)
    .where(eq(users.email, email.trim().toLowerCase()))
    .limit(1);
  const user = found[0];
  if (!user) return null;

  const rawToken = generateOpaqueToken(32);
  const tokenHash = await sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + RESET_TTL_MS);

  await db.insert(passwordResetTokens).values({
    userId: user.id,
    tokenHash,
    expiresAt,
    createdAt: new Date(),
  });

  return { rawToken, userEmail: user.email, userId: user.id };
}

export async function resetPasswordWithToken(params: {
  rawToken: string;
  newPassword: string;
  ip?: string;
  userAgent?: string;
}): Promise<boolean> {
  const check = isStrongPassword(params.newPassword);
  if (!check.ok) {
    throw new Error(check.reason || "Weak password.");
  }

  const db = await getDb();
  const tokenHash = await sha256Hex(params.rawToken.trim());
  const now = new Date();

  const rows = await db
    .select()
    .from(passwordResetTokens)
    .where(
      and(
        eq(passwordResetTokens.tokenHash, tokenHash),
        isNull(passwordResetTokens.usedAt),
        gt(passwordResetTokens.expiresAt, now)
      )
    )
    .limit(1);

  const tokenRow = rows[0];
  if (!tokenRow) return false;

  const newHash = await hashPassword(params.newPassword);

  await db.batch([
    db
      .update(passwordResetTokens)
      .set({ usedAt: now })
      .where(eq(passwordResetTokens.id, tokenRow.id)),
    db
      .update(users)
      .set({
        passwordHash: newHash,
        failedLoginCount: 0,
        lockedUntil: null,
        updatedAt: now,
      })
      .where(eq(users.id, tokenRow.userId)),
    db
      .update(sessions)
      .set({ revokedAt: now })
      .where(and(eq(sessions.userId, tokenRow.userId), isNull(sessions.revokedAt))),
  ]);

  await recordAuditEvent({
    actorUserId: tokenRow.userId,
    action: "auth.password.reset",
    summary: "Password reset completed and all sessions revoked",
    ip: params.ip,
    userAgent: params.userAgent,
  });

  return true;
}

// Keep unused sql import check clean
void sql;
