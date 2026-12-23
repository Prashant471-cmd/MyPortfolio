import { NextResponse } from "next/server";
import { getMediaKvBinding } from "@/lib/cf-env";

const SAFE_KEY_RE = /^[a-f0-9-]{36}-\d{1,4}\.(webp|avif|png|jpeg|gif)$/i;

const MIME_BY_EXT: Record<string, string> = {
  webp: "image/webp",
  avif: "image/avif",
  png: "image/png",
  jpeg: "image/jpeg",
  gif: "image/gif",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string[] }> }
) {
  const { key } = await context.params;
  if (!key || key.length !== 1 || !SAFE_KEY_RE.test(key[0])) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const kv = getMediaKvBinding();
  if (!kv) {
    return NextResponse.json({ error: "Media storage not configured" }, { status: 503 });
  }

  const result = await kv.getWithMetadata<{ contentType?: string }>(key[0], "arrayBuffer");
  if (!result.value) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const ext = key[0].split(".").pop()?.toLowerCase() ?? "webp";
  const contentType = MIME_BY_EXT[ext] ?? "application/octet-stream";

  return new NextResponse(result.value, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
