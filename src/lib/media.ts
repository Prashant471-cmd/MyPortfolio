import { fileTypeFromBuffer } from "file-type";
import type { MediaVariant } from "@/db/schema";
import { getMediaKvBinding } from "./cf-env";

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB (well within 25 MiB KV value limit)
const ALLOWED_MIME = new Map<string, "webp" | "avif" | "png" | "jpeg" | "gif">([
  ["image/png", "png"],
  ["image/jpeg", "jpeg"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
  ["image/gif", "gif"],
]);

const textDecoder = new TextDecoder();

export class UploadValidationError extends Error {
  readonly status = 400;
  constructor(message: string) {
    super(message);
  }
}

export async function deleteStoredObjects(keys: string[]): Promise<void> {
  const kv = getMediaKvBinding();
  if (!kv) return;
  for (const key of keys) {
    await kv.delete(key).catch(() => {});
  }
}

export async function validateImageSignature(
  data: ArrayBuffer | Uint8Array
): Promise<{ mime: string; ext: "webp" | "avif" | "png" | "jpeg" | "gif" }> {
  const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
  if (bytes.byteLength === 0) {
    throw new UploadValidationError("Uploaded file is empty.");
  }
  if (bytes.byteLength > MAX_UPLOAD_BYTES) {
    throw new UploadValidationError("File exceeds 8 MB limit.");
  }

  // Explicitly block SVG / XML / HTML / PHP polyglot payloads
  const headText = textDecoder
    .decode(bytes.subarray(0, Math.min(256, bytes.byteLength)))
    .toLowerCase();
  if (
    headText.includes("<svg") ||
    headText.includes("<?php") ||
    headText.includes("<script") ||
    headText.includes("<!doctype html")
  ) {
    throw new UploadValidationError(
      "Executable, HTML, and SVG files are rejected for security. Upload PNG, JPEG, WebP, AVIF, or GIF."
    );
  }

  const detected = await fileTypeFromBuffer(bytes);
  const ext = detected ? ALLOWED_MIME.get(detected.mime) : undefined;
  if (!detected || !ext) {
    throw new UploadValidationError(
      "Unsupported file signature. Only verified PNG, JPEG, WebP, AVIF, and GIF images are allowed."
    );
  }
  return { mime: detected.mime, ext };
}

function readDimensions(bytes: Uint8Array, mime: string): { width: number; height: number } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  try {
    if (mime === "image/png" && bytes.byteLength >= 24) {
      return { width: view.getUint32(16, false), height: view.getUint32(20, false) };
    }
    if (mime === "image/gif" && bytes.byteLength >= 10) {
      return { width: view.getUint16(6, true), height: view.getUint16(8, true) };
    }
    if (mime === "image/webp" && bytes.byteLength >= 30) {
      const chunk = textDecoder.decode(bytes.subarray(12, 16));
      if (chunk === "VP8X") {
        const w = 1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16));
        const h = 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16));
        return { width: w, height: h };
      }
      if (chunk === "VP8L" && bytes.byteLength >= 25) {
        const bits = view.getUint32(21, true);
        return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
      }
      if (chunk === "VP8 " && bytes.byteLength >= 30) {
        return {
          width: view.getUint16(26, true) & 0x3fff,
          height: view.getUint16(28, true) & 0x3fff,
        };
      }
    }
    if (mime === "image/jpeg") {
      let i = 2;
      while (i + 9 < bytes.byteLength) {
        if (bytes[i] !== 0xff) {
          i++;
          continue;
        }
        const marker = bytes[i + 1];
        const segLen = view.getUint16(i + 2, false);
        if (
          marker === 0xc0 ||
          marker === 0xc1 ||
          marker === 0xc2
        ) {
          return {
            height: view.getUint16(i + 5, false),
            width: view.getUint16(i + 7, false),
          };
        }
        if (segLen < 2) break;
        i += 2 + segLen;
      }
    }
  } catch {
    // Fallback to zero when container dimensions cannot be parsed quickly
  }
  return { width: 0, height: 0 };
}

export async function processAndStoreImage(params: {
  bytes: Uint8Array;
  originalFilename: string;
  hintWidth?: number;
  hintHeight?: number;
}): Promise<{
  storageKeyBase: string;
  mimeType: string;
  bytes: number;
  width: number;
  height: number;
  publicUrl: string;
  variants: MediaVariant[];
}> {
  const { mime, ext } = await validateImageSignature(params.bytes);
  const kv = getMediaKvBinding();
  if (!kv) {
    throw new Error("Cloudflare KV binding `MEDIA_KV` is not configured.");
  }

  const parsedDims = readDimensions(params.bytes, mime);
  const width = parsedDims.width || Math.max(0, Math.min(8000, params.hintWidth ?? 0));
  const height = parsedDims.height || Math.max(0, Math.min(8000, params.hintHeight ?? 0));

  const storageKeyBase = crypto.randomUUID();
  const key = `${storageKeyBase}-${width || 0}.${ext}`;
  const exactCopy = new Uint8Array(new ArrayBuffer(params.bytes.byteLength));
  exactCopy.set(params.bytes);

  await kv.put(key, exactCopy.buffer, {
    metadata: {
      contentType: mime,
      filename: params.originalFilename.slice(0, 120),
      width,
      height,
      bytes: exactCopy.byteLength,
    },
  });

  const url = `/api/media/${key}`;
  const variant: MediaVariant = {
    format: ext,
    width,
    url,
    key,
    bytes: exactCopy.byteLength,
  };

  return {
    storageKeyBase,
    mimeType: mime,
    bytes: exactCopy.byteLength,
    width,
    height,
    publicUrl: url,
    variants: [variant],
  };
}
