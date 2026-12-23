import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminSession } from "@/lib/auth";
import { handleApiError } from "@/lib/http";
import { signPreviewToken } from "@/lib/preview";

const schema = z.object({
  entityType: z.enum(["page", "case_study"]),
  slug: z.string().min(1).max(120),
});

export async function POST(request: Request) {
  try {
    await requireAdminSession({ request, action: "dashboard:read" });
    const parsed = schema.parse(await request.json());
    const token = await signPreviewToken({
      entityType: parsed.entityType,
      slug: parsed.slug,
      ttlSeconds: 300,
    });
    return NextResponse.json({
      token,
      previewUrl: `/preview?token=${encodeURIComponent(token)}`,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
