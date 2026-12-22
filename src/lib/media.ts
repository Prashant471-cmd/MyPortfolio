import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";
import { fileTypeFromBuffer } from "file-type";
import type { MediaVariant } from "@/db/schema";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/avif",
  "image/gif",
]);
const RESPONSIVE_WIDTHS = [400, 800, 1360];

export class UploadValidationError extends Error {
  readonly status = 400;
  constructor(message: string) {
    super(message);
  }
}

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID?.trim() &&
      process.env.R2_ACCESS_KEY_ID?.trim() &&
      process.env.R2_SECRET_ACCESS_KEY?.trim() &&
      process.env.R2_BUCKET?.trim()
  );
}

function getR2Client(): S3Client {
  return new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

export function getLocalStorageRoot(): string {
  return path.resolve(process.cwd(), ".local-storage", "media");
}

function buildPublicUrl(key: string): string {
  if (isR2Configured() && process.env.R2_PUBLIC_URL?.trim()) {
    return `${process.env.R2_PUBLIC_URL.replace(/\/$/, "")}/${key}`;
  }
  return `/api/media/${key}`;
}

async function putObject(key: string, body: Buffer, contentType: string): Promise<void> {
  if (isR2Configured()) {
    const client = getR2Client();
    await client.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET!,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
    return;
  }

  const root = getLocalStorageRoot();
  const safePath = path.resolve(root, key);
  if (!safePath.startsWith(root + path.sep)) {
    throw new Error("Refusing to write outside local storage directory.");
  }
  await mkdir(path.dirname(safePath), { recursive: true });
  await writeFile(safePath, body);
}

export async function deleteStoredObjects(keys: string[]): Promise<void> {
  if (isR2Configured()) {
    const client = getR2Client();
    for (const key of keys) {
      await client
        .send(
          new DeleteObjectCommand({
            Bucket: process.env.R2_BUCKET!,
            Key: key,
          })
        )
        .catch(() => {});
    }
    return;
  }

  const root = getLocalStorageRoot();
  for (const key of keys) {
    const safePath = path.resolve(root, key);
    if (safePath.startsWith(root + path.sep)) {
      await rm(safePath, { force: true }).catch(() => {});
    }
  }
}

export async function validateImageSignature(buffer: Buffer): Promise<string> {
  if (buffer.byteLength === 0) {
    throw new UploadValidationError("Uploaded file is empty.");
  }
  if (buffer.byteLength > MAX_UPLOAD_BYTES) {
    throw new UploadValidationError("File exceeds 10 MB limit.");
  }

  // Block SVG / XML / HTML / PHP polyglots explicitly by inspecting magic bytes AND header text
  const headText = buffer.subarray(0, 256).toString("utf8").toLowerCase();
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

  const detected = await fileTypeFromBuffer(buffer);
  if (!detected || !ALLOWED_MIME.has(detected.mime)) {
    throw new UploadValidationError(
      "Unsupported file signature. Only verified PNG, JPEG, WebP, AVIF, and GIF images are allowed."
    );
  }
  return detected.mime;
}

export async function processAndStoreImage(params: {
  buffer: Buffer;
  originalFilename: string;
}): Promise<{
  storageKeyBase: string;
  mimeType: string;
  bytes: number;
  width: number;
  height: number;
  publicUrl: string;
  variants: MediaVariant[];
}> {
  await validateImageSignature(params.buffer);

  // Re-encoding through sharp strips ALL EXIF, GPS, ICC, and polyglot payloads
  const baseImage = sharp(params.buffer, { failOn: "error", limitInputPixels: 40_000_000 });
  const metadata = await baseImage.metadata();
  if (!metadata.width || !metadata.height) {
    throw new UploadValidationError("Could not read valid image dimensions.");
  }

  const storageKeyBase = randomUUID();
  const widths = Array.from(
    new Set(
      RESPONSIVE_WIDTHS.filter((w) => w < metadata.width!).concat(
        Math.min(metadata.width!, 1600)
      )
    )
  ).sort((a, b) => a - b);

  const variants: MediaVariant[] = [];

  for (const w of widths) {
    const webpBuf = await sharp(params.buffer)
      .rotate()
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();
    const webpKey = `${storageKeyBase}-${w}.webp`;
    await putObject(webpKey, webpBuf, "image/webp");
    variants.push({
      format: "webp",
      width: w,
      url: buildPublicUrl(webpKey),
      key: webpKey,
      bytes: webpBuf.byteLength,
    });

    const avifBuf = await sharp(params.buffer)
      .rotate()
      .resize({ width: w, withoutEnlargement: true })
      .avif({ quality: 72 })
      .toBuffer();
    const avifKey = `${storageKeyBase}-${w}.avif`;
    await putObject(avifKey, avifBuf, "image/avif");
    variants.push({
      format: "avif",
      width: w,
      url: buildPublicUrl(avifKey),
      key: avifKey,
      bytes: avifBuf.byteLength,
    });
  }

  const largestWebp = variants
    .filter((v) => v.format === "webp")
    .sort((a, b) => b.width - a.width)[0];

  return {
    storageKeyBase,
    mimeType: "image/webp",
    bytes: largestWebp.bytes,
    width: metadata.width,
    height: metadata.height,
    publicUrl: largestWebp.url,
    variants,
  };
}
