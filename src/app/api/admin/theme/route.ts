import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { themeTokens } from "@/db/schema";
import { recordAuditEvent } from "@/lib/audit";
import { getClientIp, requireAdminSession } from "@/lib/auth";
import { evaluateThemeContrast } from "@/lib/contrast";
import { verifyCsrfToken } from "@/lib/csrf";
import { handleApiError } from "@/lib/http";
import { createRevision } from "@/lib/revisions";
import { sanitizeScopedCss } from "@/lib/sanitize-css";
import { themeTokensSchema } from "@/lib/validators/blocks";

export async function GET(request: Request) {
  try {
    await requireAdminSession({ request, action: "theme:read" });
    const db = await getDb();
    const rows = await db.select().from(themeTokens).where(eq(themeTokens.id, 1)).limit(1);
    const theme = rows[0] ?? null;
    return NextResponse.json({
      theme,
      contrast: theme ? evaluateThemeContrast(theme.colorsJson) : [],
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: Request) {
  try {
    const session = await requireAdminSession({ request, action: "theme:write" });
    await verifyCsrfToken(request, session.csrfToken);

    const parsed = themeTokensSchema.parse(await request.json());
    const sanitized = sanitizeScopedCss(parsed.customCssRaw);
    if (sanitized.error) {
      return NextResponse.json({ error: sanitized.error }, { status: 400 });
    }

    const db = await getDb();
    const [updated] = await db
      .insert(themeTokens)
      .values({
        id: 1,
        colorsJson: parsed.colors,
        fontsJson: parsed.fonts,
        typeScaleJson: parsed.typeScale,
        spacingJson: parsed.spacing,
        radiiJson: parsed.radii,
        shadowsJson: parsed.shadows,
        containerMax: parsed.containerMax,
        customCssRaw: parsed.customCssRaw,
        customCssSanitized: sanitized.css,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: themeTokens.id,
        set: {
          colorsJson: parsed.colors,
          fontsJson: parsed.fonts,
          typeScaleJson: parsed.typeScale,
          spacingJson: parsed.spacing,
          radiiJson: parsed.radii,
          shadowsJson: parsed.shadows,
          containerMax: parsed.containerMax,
          customCssRaw: parsed.customCssRaw,
          customCssSanitized: sanitized.css,
          updatedAt: new Date(),
        },
      })
      .returning();

    await createRevision({
      entityType: "theme",
      entityId: "1",
      snapshot: parsed,
      changeNote: "Updated design tokens / scoped CSS",
      createdBy: session.userId,
    });

    await recordAuditEvent({
      actorUserId: session.userId,
      actorEmail: session.email,
      action: "theme.update",
      entityType: "theme",
      entityId: "1",
      summary: `Updated theme tokens${sanitized.removed.length ? ` (stripped ${sanitized.removed.length} unsafe CSS item(s))` : ""}`,
      ip: getClientIp(request),
      userAgent: request.headers.get("user-agent") ?? "",
    });

    try {
      revalidateTag("theme");
    } catch {
      // safe in unit test context
    }

    return NextResponse.json({
      theme: updated,
      contrast: evaluateThemeContrast(updated.colorsJson),
      removedCss: sanitized.removed,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
