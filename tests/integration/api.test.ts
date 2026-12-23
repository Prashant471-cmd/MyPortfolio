import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import * as OTPAuth from "otpauth";
import { eq } from "drizzle-orm";
import {
  resetMockCloudflareEnv,
  type MockD1Database,
} from "../mocks/cloudflare-workers";
import { getDb } from "@/db";
import { runSeed } from "@/db/seed";
import { caseStudies, mediaAssets, pages, users } from "@/db/schema";
import { hashPassword, SESSION_COOKIE_NAME } from "@/lib/auth";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { GET as enrollGet, POST as enrollPost } from "@/app/api/auth/2fa/enroll/route";
import { POST as verifyPost } from "@/app/api/auth/2fa/verify/route";
import { POST as logoutAllPost } from "@/app/api/auth/logout-all/route";
import { GET as pagesGet } from "@/app/api/admin/pages/route";
import { PATCH as pagePatch } from "@/app/api/admin/pages/[id]/route";
import { GET as themeGet, PUT as themePut } from "@/app/api/admin/theme/route";
import { GET as messagesGet } from "@/app/api/admin/messages/route";
import { GET as mediaGet, POST as mediaPost } from "@/app/api/admin/media/route";
import { DELETE as mediaDelete } from "@/app/api/admin/media/[id]/route";
import { GET as serveMediaGet } from "@/app/api/media/[...key]/route";
import { GET as revisionsGet, POST as revisionsPost } from "@/app/api/admin/revisions/route";
import { GET as dashboardGet } from "@/app/api/admin/dashboard/route";
import { POST as contactPost } from "@/app/api/contact/route";
import { POST as cronPost } from "@/app/api/cron/publish/route";
import { clearTestMailbox, getTestMailbox } from "@/lib/email";

function makeReq(
  url: string,
  init: RequestInit & { cookie?: string; csrf?: string; origin?: string } = {}
) {
  const headers = new Headers(init.headers);
  headers.set("host", "localhost:3001");
  if ((init.method ?? "GET") !== "GET") {
    headers.set("origin", init.origin ?? "http://localhost:3001");
    if (!(init.body instanceof FormData) && !headers.has("content-type")) {
      headers.set("content-type", "application/json");
    }
  }
  if (init.cookie) headers.set("cookie", init.cookie);
  if (init.csrf) headers.set("x-csrf-token", init.csrf);
  return new Request(url, { ...init, headers });
}

function extractCookie(res: Response): string {
  const raw = res.headers.get("set-cookie") ?? "";
  return raw.split(";")[0];
}

describe("Integration: Full Auth, RBAC, CMS, KV Media, Contact, Cron & Rollback (Cloudflare D1 SQLite)", () => {
  const ownerPass = "Str0ng!PortfolioPass2026";
  const editorPass = "Editor!SafePass2026";
  let mockDb: MockD1Database;
  let ownerCookie = "";
  let ownerCsrf = "";
  let totpSecret = "";
  let editorCookie = "";
  let editorCsrf = "";

  beforeAll(async () => {
    const setup = resetMockCloudflareEnv({
      NODE_ENV: "test",
      BETTER_AUTH_SECRET: "test-secret-with-at-least-32-characters-long-xyz",
      NEXT_PUBLIC_SITE_URL: "http://localhost:3001",
      CRON_SECRET: "test-cron-secret-1234567890abcdef",
      OWNER_EMAIL: "owner@test.local",
      OWNER_NAME: "Owner Test",
      OWNER_PASSWORD: ownerPass,
    });
    mockDb = setup.db;

    const initSql = readFileSync(
      path.resolve(process.cwd(), "drizzle", "d1", "0001_init.sql"),
      "utf8"
    );
    await mockDb.exec(initSql);
    await runSeed();

    const db = await getDb();
    await db.insert(users).values({
      email: "editor@test.local",
      name: "Editor Test",
      passwordHash: await hashPassword(editorPass),
      role: "editor",
      twoFactorEnabled: false,
      mustEnroll2fa: true,
    });
  });

  afterAll(() => {
    mockDb?.close();
  });

  it("seeds all portfolio content accurately", async () => {
    const db = await getDb();
    const allPages = await db.select().from(pages);
    const allStudies = await db.select().from(caseStudies);
    const allMedia = await db.select().from(mediaAssets);
    expect(allPages.length).toBe(1);
    expect(allStudies.filter((c) => c.status === "published")).toHaveLength(4);
    expect(allStudies.filter((c) => c.status === "draft")).toHaveLength(3);
    expect(allMedia.length).toBe(17);
  });

  it("blocks unauthenticated access to admin API (401)", async () => {
    const res = await pagesGet(makeReq("http://localhost:3001/api/admin/pages"));
    expect(res.status).toBe(401);
  });

  it("locks account after 5 failed password attempts (423)", async () => {
    for (let i = 0; i < 4; i++) {
      const r = await loginPost(
        makeReq("http://localhost:3001/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email: "owner@test.local", password: "WrongPassword1" }),
        })
      );
      expect(r.status).toBe(401);
    }
    const fifth = await loginPost(
      makeReq("http://localhost:3001/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "owner@test.local", password: "WrongPassword1" }),
      })
    );
    expect(fifth.status).toBe(423);

    const db = await getDb();
    await db
      .update(users)
      .set({ lockedUntil: null, failedLoginCount: 0 })
      .where(eq(users.email, "owner@test.local"));
  });

  it("enforces mandatory 2FA enrollment before granting admin access", async () => {
    const loginRes = await loginPost(
      makeReq("http://localhost:3001/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "owner@test.local", password: ownerPass }),
      })
    );
    expect(loginRes.status).toBe(200);
    const loginJson = (await loginRes.json()) as { nextStep: string; csrfToken: string };
    expect(loginJson.nextStep).toBe("enroll-2fa");
    ownerCookie = extractCookie(loginRes);
    ownerCsrf = loginJson.csrfToken;

    const blocked = await pagesGet(
      makeReq("http://localhost:3001/api/admin/pages", { cookie: ownerCookie })
    );
    expect(blocked.status).toBe(403);

    const enrGet = await enrollGet(
      makeReq("http://localhost:3001/api/auth/2fa/enroll", { cookie: ownerCookie })
    );
    const enrData = (await enrGet.json()) as { secret: string; qrDataUrl: string };
    expect(enrData.qrDataUrl.startsWith("data:image/svg+xml")).toBe(true);
    totpSecret = enrData.secret;
    const totp = new OTPAuth.TOTP({
      secret: OTPAuth.Secret.fromBase32(totpSecret),
      digits: 6,
      period: 30,
    });

    const confirmRes = await enrollPost(
      makeReq("http://localhost:3001/api/auth/2fa/enroll", {
        method: "POST",
        cookie: ownerCookie,
        csrf: ownerCsrf,
        body: JSON.stringify({ code: totp.generate() }),
      })
    );
    expect(confirmRes.status).toBe(200);
    const confirmJson = (await confirmRes.json()) as { backupCodes: string[] };
    expect(confirmJson.backupCodes).toHaveLength(8);

    const dash = await dashboardGet(
      makeReq("http://localhost:3001/api/admin/dashboard", { cookie: ownerCookie })
    );
    expect(dash.status).toBe(200);
    const dashJson = (await dash.json()) as { stats: { pages: { published: number }; media: number } };
    expect(dashJson.stats.pages.published).toBe(1);
    expect(dashJson.stats.media).toBe(17);
  });

  it("rejects CSRF attacks (wrong origin or missing x-csrf-token)", async () => {
    const crossOrigin = await themePut(
      makeReq("http://localhost:3001/api/admin/theme", {
        method: "PUT",
        cookie: ownerCookie,
        csrf: ownerCsrf,
        origin: "https://evil.example",
        body: JSON.stringify({}),
      })
    );
    expect(crossOrigin.status).toBe(403);

    const missingToken = await themePut(
      makeReq("http://localhost:3001/api/admin/theme", {
        method: "PUT",
        cookie: ownerCookie,
        body: JSON.stringify({}),
      })
    );
    expect(missingToken.status).toBe(403);
  });

  it("enforces RBAC: editor can read pages but NOT theme or inbox", async () => {
    const loginRes = await loginPost(
      makeReq("http://localhost:3001/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "editor@test.local", password: editorPass }),
      })
    );
    editorCookie = extractCookie(loginRes);
    editorCsrf = ((await loginRes.json()) as { csrfToken: string }).csrfToken;

    const eGet = await enrollGet(
      makeReq("http://localhost:3001/api/auth/2fa/enroll", { cookie: editorCookie })
    );
    const { secret } = (await eGet.json()) as { secret: string };
    const code = new OTPAuth.TOTP({
      secret: OTPAuth.Secret.fromBase32(secret),
      digits: 6,
      period: 30,
    }).generate();
    await enrollPost(
      makeReq("http://localhost:3001/api/auth/2fa/enroll", {
        method: "POST",
        cookie: editorCookie,
        csrf: editorCsrf,
        body: JSON.stringify({ code }),
      })
    );

    expect((await pagesGet(makeReq("http://localhost:3001/api/admin/pages", { cookie: editorCookie }))).status).toBe(200);
    expect((await messagesGet(makeReq("http://localhost:3001/api/admin/messages", { cookie: editorCookie }))).status).toBe(403);
    expect((await themePut(makeReq("http://localhost:3001/api/admin/theme", {
      method: "PUT",
      cookie: editorCookie,
      csrf: editorCsrf,
      body: JSON.stringify({}),
    }))).status).toBe(403);
    expect((await themeGet(makeReq("http://localhost:3001/api/admin/theme", { cookie: editorCookie }))).status).toBe(200);
  });

  it("sanitizes XSS payloads on page publish and supports version restore", async () => {
    const db = await getDb();
    const [home] = await db.select().from(pages).where(eq(pages.slug, "/")).limit(1);

    const patchRes = await pagePatch(
      makeReq(`http://localhost:3001/api/admin/pages/${home.id}`, {
        method: "PATCH",
        cookie: ownerCookie,
        csrf: ownerCsrf,
        body: JSON.stringify({
          mode: "publish",
          slug: "/",
          title: "Home",
          status: "published",
          blocks: [
            {
              id: "rt-xss",
              type: "rich_text",
              visible: true,
              variant: "default",
              background: "canvas",
              spacingTop: "md",
              spacingBottom: "md",
              data: {
                heading: "Safe",
                html: `<p>Clean<script>alert("xss")</script><img src=x onerror=alert(1)></p>`,
              },
            },
          ],
        }),
      }),
      { params: Promise.resolve({ id: home.id }) }
    );
    expect(patchRes.status).toBe(200);
    const updated = ((await patchRes.json()) as {
      page: { publishedBlocksJson: Array<{ data: { html: string } }> };
    }).page;
    expect(updated.publishedBlocksJson[0].data.html).not.toContain("<script");
    expect(updated.publishedBlocksJson[0].data.html).not.toContain("onerror");

    const revRes = await revisionsGet(
      makeReq(`http://localhost:3001/api/admin/revisions?entityType=page&entityId=${home.id}`, {
        cookie: ownerCookie,
      })
    );
    const revJson = (await revRes.json()) as { revisions: Array<{ id: string; versionNumber: number }> };
    const v1 = revJson.revisions.find((r) => r.versionNumber === 1);
    expect(v1).toBeDefined();

    const restoreRes = await revisionsPost(
      makeReq("http://localhost:3001/api/admin/revisions", {
        method: "POST",
        cookie: ownerCookie,
        csrf: ownerCsrf,
        body: JSON.stringify({ revisionId: v1!.id }),
      })
    );
    expect(restoreRes.status).toBe(200);
  });

  it("uploads a valid PNG to Workers KV, serves it with nosniff, and blocks in-use deletion (409)", async () => {
    const pngBytes = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
      0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
      0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01,
      0x08, 0x06, 0x00, 0x00, 0x00, 0x1f, 0x15, 0xc4,
      0x89,
    ]);
    const form = new FormData();
    form.append("file", new File([pngBytes], "sample.png", { type: "image/png" }));
    form.append("altText", "Tiny 1x1 test PNG");

    const uploadRes = await mediaPost(
      makeReq("http://localhost:3001/api/admin/media", {
        method: "POST",
        cookie: ownerCookie,
        csrf: ownerCsrf,
        body: form,
      })
    );
    expect(uploadRes.status).toBe(201);
    const { asset } = (await uploadRes.json()) as {
      asset: { id: string; publicUrl: string; width: number; height: number };
    };
    expect(asset.width).toBe(1);
    expect(asset.height).toBe(1);

    const key = asset.publicUrl.replace("/api/media/", "");
    const served = await serveMediaGet(
      makeReq(`http://localhost:3001${asset.publicUrl}`),
      { params: Promise.resolve({ key: [key] }) }
    );
    expect(served.status).toBe(200);
    expect(served.headers.get("content-type")).toBe("image/png");
    expect(served.headers.get("x-content-type-options")).toBe("nosniff");

    const listRes = await mediaGet(
      makeReq("http://localhost:3001/api/admin/media", { cookie: ownerCookie })
    );
    expect(listRes.status).toBe(200);

    // Unused uploaded asset can be deleted cleanly
    const delUnused = await mediaDelete(
      makeReq(`http://localhost:3001/api/admin/media/${asset.id}`, {
        method: "DELETE",
        cookie: ownerCookie,
        csrf: ownerCsrf,
      }),
      { params: Promise.resolve({ id: asset.id }) }
    );
    expect(delUnused.status).toBe(200);

    // In-use seeded hero portrait MUST be blocked (409)
    const db = await getDb();
    const [heroAsset] = await db
      .select()
      .from(mediaAssets)
      .where(eq(mediaAssets.storageKeyBase, "seed-portrait-hero"))
      .limit(1);
    const blocked = await mediaDelete(
      makeReq(`http://localhost:3001/api/admin/media/${heroAsset.id}`, {
        method: "DELETE",
        cookie: ownerCookie,
        csrf: ownerCsrf,
      }),
      { params: Promise.resolve({ id: heroAsset.id }) }
    );
    expect(blocked.status).toBe(409);
  });

  it("handles contact form submissions, email alert, and honeypot drop", async () => {
    clearTestMailbox();
    const res = await contactPost(
      makeReq("http://localhost:3001/api/contact", {
        method: "POST",
        body: JSON.stringify({
          name: "Hiring Manager",
          email: "hr@company.com",
          subject: "Internship",
          body: "We loved your Attendance System case study!",
        }),
      })
    );
    expect(res.status).toBe(201);
    expect(getTestMailbox()).toHaveLength(1);

    const bot = await contactPost(
      makeReq("http://localhost:3001/api/contact", {
        method: "POST",
        body: JSON.stringify({
          name: "Spam Bot",
          email: "bot@spam.test",
          body: "Buy crypto now please click this link.",
          website: "https://spam.example",
        }),
      })
    );
    expect(bot.status).toBe(200);
    expect(getTestMailbox()).toHaveLength(1);
  });

  it("protects scheduled publish cron and publishes due items", async () => {
    const unauth = await cronPost(
      makeReq("http://localhost:3001/api/cron/publish", { method: "POST" })
    );
    expect(unauth.status).toBe(401);

    const db = await getDb();
    await db
      .update(caseStudies)
      .set({ status: "scheduled", scheduledFor: new Date(Date.now() - 60_000) })
      .where(eq(caseStudies.slug, "dotm-website-redesign"));

    const ok = await cronPost(
      makeReq("http://localhost:3001/api/cron/publish", {
        method: "POST",
        headers: { Authorization: "Bearer test-cron-secret-1234567890abcdef" },
      })
    );
    expect(ok.status).toBe(200);
    const body = (await ok.json()) as { publishedCaseStudies: number };
    expect(body.publishedCaseStudies).toBe(1);
  });

  it("supports 'log out everywhere' revoking active sessions immediately", async () => {
    const l2 = await loginPost(
      makeReq("http://localhost:3001/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: "owner@test.local", password: ownerPass }),
      })
    );
    const l2Json = (await l2.json()) as { nextStep: string; csrfToken: string };
    expect(l2Json.nextStep).toBe("verify-2fa");
    const c2 = extractCookie(l2);
    const code = new OTPAuth.TOTP({
      secret: OTPAuth.Secret.fromBase32(totpSecret),
      digits: 6,
      period: 30,
    }).generate();
    await verifyPost(
      makeReq("http://localhost:3001/api/auth/2fa/verify", {
        method: "POST",
        cookie: c2,
        csrf: l2Json.csrfToken,
        body: JSON.stringify({ code }),
      })
    );

    const outAll = await logoutAllPost(
      makeReq("http://localhost:3001/api/auth/logout-all", {
        method: "POST",
        cookie: c2,
        csrf: l2Json.csrfToken,
      })
    );
    expect(outAll.status).toBe(200);
    expect(extractCookie(outAll)).toContain(`${SESSION_COOKIE_NAME}=`);

    expect((await pagesGet(makeReq("http://localhost:3001/api/admin/pages", { cookie: ownerCookie }))).status).toBe(401);
    expect((await pagesGet(makeReq("http://localhost:3001/api/admin/pages", { cookie: c2 }))).status).toBe(401);
  });

  it("executes D1 rollback migration SQL cleanly", async () => {
    const downSql = readFileSync(
      path.resolve(process.cwd(), "drizzle", "d1", "rollbacks", "0001_init_down.sql"),
      "utf8"
    );
    await expect(mockDb.exec(downSql)).resolves.toBeDefined();
  });
});
