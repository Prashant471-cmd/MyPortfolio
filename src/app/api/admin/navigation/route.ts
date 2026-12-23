import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { navigationItems, socialLinks } from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { getClientIp, requireAdminSession } from "@/lib/auth";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";
import { navigationItemInputSchema, socialLinkInputSchema } from "@/lib/validators/blocks";

const navPayloadSchema = z.object({
  navigationItems: z.array(navigationItemInputSchema).max(20),
  socialLinks: z.array(socialLinkInputSchema).max(20),
});

export async function GET(request: Request) {
  try {
    await requireAdminSession({ request, action: "navigation:read" });
    const db = await getDb();
    const nav = await db
      .select()
      .from(navigationItems)
      .orderBy(asc(navigationItems.location), asc(navigationItems.sortOrder));
    const socials = await db
      .select()
      .from(socialLinks)
      .orderBy(asc(socialLinks.sortOrder));
    return NextResponse.json({ navigationItems: nav, socialLinks: socials });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "navigation:write" });
    await verifyCsrfToken(request, session.csrfToken);

    const parsed = navPayloadSchema.parse(await request.json());
    const db = await getDb();

    const navOps = parsed.navigationItems.map((n, i) =>
      db.insert(navigationItems).values({
        ...n,
        showCountFrom: n.showCountFrom ?? null,
        sortOrder: i,
      })
    );
    const socialOps = parsed.socialLinks.map((s, i) =>
      db.insert(socialLinks).values({
        ...s,
        sortOrder: i,
      })
    );

    await db.batch([
      db.delete(navigationItems),
      ...navOps,
      db.delete(socialLinks),
      ...socialOps,
    ]);

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "navigation.update",
      entityType: "navigation",
      summary: `Updated ${parsed.navigationItems.length} nav item(s) and ${parsed.socialLinks.length} social link(s)`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    try {
      revalidateTag("navigation");
    } catch {
      // safe in tests
    }

    const nav = await db
      .select()
      .from(navigationItems)
      .orderBy(asc(navigationItems.location), asc(navigationItems.sortOrder));
    const socials = await db
      .select()
      .from(socialLinks)
      .orderBy(asc(socialLinks.sortOrder));
    return NextResponse.json({ navigationItems: nav, socialLinks: socials });
  } catch (err) {
    return handleApiError(err);
  }
}
