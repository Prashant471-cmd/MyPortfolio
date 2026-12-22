import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getLocalStorageRoot } from "@/lib/media";

const SAFE_KEY_RE = /^[a-f0-9-]{36}-\d{2,4}\.(webp|avif)$/i;

export async function GET(
  _request: Request,
  context: { params: Promise<{ key: string[] }> }
) {
  const { key } = await context.params;
  if (!key || key.length !== 1 || !SAFE_KEY_RE.test(key[0])) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const root = getLocalStorageRoot();
  const abs = path.resolve(root, key[0]);
  if (!abs.startsWith(root + path.sep)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const data = await readFile(abs);
    const contentType = key[0].endsWith(".avif") ? "image/avif" : "image/webp";
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
