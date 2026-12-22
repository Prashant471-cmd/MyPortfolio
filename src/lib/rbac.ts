export type Role = "owner" | "editor";

export type AdminAction =
  | "dashboard:read"
  | "pages:read"
  | "pages:write"
  | "pages:publish"
  | "pages:delete"
  | "case_studies:read"
  | "case_studies:write"
  | "case_studies:publish"
  | "case_studies:delete"
  | "media:read"
  | "media:write"
  | "media:delete"
  | "navigation:read"
  | "navigation:write"
  | "revisions:read"
  | "revisions:restore"
  | "theme:read"
  | "theme:write"
  | "settings:read"
  | "settings:write"
  | "redirects:write"
  | "messages:read"
  | "messages:write"
  | "messages:delete"
  | "audit:read"
  | "backups:export"
  | "backups:import"
  | "users:manage";

const OWNER_ONLY = new Set<AdminAction>([
  "theme:write",
  "settings:write",
  "redirects:write",
  "messages:read",
  "messages:write",
  "messages:delete",
  "audit:read",
  "backups:export",
  "backups:import",
  "users:manage",
  "pages:delete",
  "case_studies:delete",
]);

export function canPerform(role: Role, action: AdminAction): boolean {
  if (role === "owner") return true;
  if (role === "editor") return !OWNER_ONLY.has(action);
  return false;
}

export class ForbiddenError extends Error {
  readonly status = 403;
  constructor(action: string) {
    super(`Insufficient permissions for ${action}.`);
  }
}

export function assertCanPerform(role: Role, action: AdminAction): void {
  if (!canPerform(role, action)) {
    throw new ForbiddenError(action);
  }
}
