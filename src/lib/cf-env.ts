import { env } from "cloudflare:workers";

type EnvRecord = Record<string, unknown>;

function readWorkerEnv(): EnvRecord {
  return (env ?? {}) as EnvRecord;
}

export function getStringEnv(key: string): string | undefined {
  const fromWorker = readWorkerEnv()[key];
  if (typeof fromWorker === "string" && fromWorker.trim().length > 0) {
    return fromWorker.trim();
  }
  if (typeof process !== "undefined" && process.env) {
    const fromProcess = process.env[key];
    if (typeof fromProcess === "string" && fromProcess.trim().length > 0) {
      return fromProcess.trim();
    }
  }
  return undefined;
}

export function isProductionRuntime(): boolean {
  const nodeEnv = getStringEnv("NODE_ENV");
  if (nodeEnv === "test" || nodeEnv === "development") return false;
  const siteUrl = getStringEnv("NEXT_PUBLIC_SITE_URL") ?? "";
  if (nodeEnv === "production") return true;
  return siteUrl.startsWith("https://");
}

export function getD1Binding(): D1Database {
  const binding = readWorkerEnv().DB;
  if (!binding || typeof (binding as D1Database).prepare !== "function") {
    throw new Error(
      "Cloudflare D1 binding `DB` is not configured. Check cloudflare.config.ts."
    );
  }
  return binding as D1Database;
}

export function getMediaKvBinding(): KVNamespace | null {
  const binding = readWorkerEnv().MEDIA_KV;
  if (binding && typeof (binding as KVNamespace).get === "function") {
    return binding as KVNamespace;
  }
  return null;
}
