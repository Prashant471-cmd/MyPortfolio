import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "./auth";
import { CsrfError } from "./csrf";
import { ForbiddenError } from "./rbac";
import { UploadValidationError } from "./media";

export function handleApiError(err: unknown): NextResponse {
  if (err instanceof AuthError) {
    return NextResponse.json(
      { error: err.message, code: err.code },
      { status: err.status }
    );
  }
  if (err instanceof ForbiddenError || err instanceof CsrfError) {
    return NextResponse.json(
      { error: err.message, code: "FORBIDDEN" },
      { status: err.status }
    );
  }
  if (err instanceof UploadValidationError) {
    return NextResponse.json(
      { error: err.message, code: "INVALID_UPLOAD" },
      { status: err.status }
    );
  }
  if (err instanceof ZodError) {
    return NextResponse.json(
      {
        error: "Validation failed.",
        code: "VALIDATION_ERROR",
        issues: err.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 }
    );
  }

  console.error("[api:error]", err instanceof Error ? err.message : err);
  return NextResponse.json(
    { error: "An unexpected error occurred.", code: "INTERNAL_ERROR" },
    { status: 500 }
  );
}
