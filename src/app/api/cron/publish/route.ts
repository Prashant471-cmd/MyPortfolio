import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { getStringEnv } from "@/lib/cf-env";
import { safeEqualString } from "@/lib/crypto";
import { publishDueScheduledContent } from "@/lib/scheduled-publish";

export async function POST(request: Request) {
  const expected = getStringEnv("CRON_SECRET");
  const authHeader = request.headers.get("authorization") ?? "";
  const provided = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";

  if (
    !expected ||
    expected.length < 16 ||
    !provided ||
    !(await safeEqualString(provided, expected))
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await publishDueScheduledContent("system:cron");

  try {
    if (result.publishedPages > 0) revalidateTag("pages");
    if (result.publishedCaseStudies > 0) revalidateTag("case-studies");
  } catch {
    // Safe outside incremental cache runtime (e.g., direct integration tests)
  }

  return NextResponse.json({
    ok: true,
    ...result,
  });
}
