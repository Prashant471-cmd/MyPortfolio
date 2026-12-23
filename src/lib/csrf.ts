import { getStringEnv } from "./cf-env";
import { safeEqualString } from "./crypto";

export class CsrfError extends Error {
  readonly status = 403;
  constructor(message = "CSRF verification failed.") {
    super(message);
  }
}

export function verifySameOrigin(request: Request): void {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return;

  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const configuredOrigin = getStringEnv("NEXT_PUBLIC_SITE_URL");

  const allowedHosts = new Set<string>();
  if (host) allowedHosts.add(host.toLowerCase());
  if (configuredOrigin) {
    try {
      const configuredHost = new URL(configuredOrigin).host.toLowerCase();
      allowedHosts.add(configuredHost);
      // Allow www / apex pair for the configured custom domain
      if (configuredHost.startsWith("www.")) {
        allowedHosts.add(configuredHost.slice(4));
      } else {
        allowedHosts.add(`www.${configuredHost}`);
      }
    } catch {
      // ignore invalid env value
    }
  }

  const candidate = origin || referer;
  if (!candidate) {
    throw new CsrfError("Missing Origin header.");
  }

  let candidateHost = "";
  try {
    candidateHost = new URL(candidate).host.toLowerCase();
  } catch {
    throw new CsrfError("Invalid Origin header.");
  }

  if (!allowedHosts.has(candidateHost)) {
    throw new CsrfError("Cross-origin request blocked.");
  }
}

export async function verifyCsrfToken(
  request: Request,
  sessionCsrfToken: string
): Promise<void> {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return;

  verifySameOrigin(request);

  const headerToken = request.headers.get("x-csrf-token");
  if (!headerToken || !(await safeEqualString(headerToken, sessionCsrfToken))) {
    throw new CsrfError("Invalid CSRF token.");
  }
}
