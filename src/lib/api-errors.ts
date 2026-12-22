/**
 * Pure helpers mapping domain/infrastructure failures to HTTP semantics for
 * Route Handlers. Kept free of `next/server` imports so unit tests can exercise
 * the mapping without a request context.
 */

export const PRISMA_UNIQUE_CONSTRAINT_ERROR = "P2002";

const CONFLICT_ERROR_MESSAGES = [
  "sold out",
  "already reviewed",
  "just sold out",
  "does not have enough stock",
] as const;

export interface PrismaLikeError {
  code?: string;
  message?: string;
}

export function isPrismaUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    (err as PrismaLikeError).code === PRISMA_UNIQUE_CONSTRAINT_ERROR
  );
}

/**
 * Maps a thrown error or an action-level domain failure to an HTTP status:
 * - sold-out / duplicate-review conflicts -> 409
 * - Prisma unique constraint violations (duplicate review rows) -> 409
 * - validation-shaped failures -> 400
 * - anything unknown -> 500
 */
export function statusForError(err: unknown): number {
  if (isPrismaUniqueConstraintError(err)) return 409;

  const message =
    typeof err === "object" && err !== null && typeof (err as PrismaLikeError).message === "string"
      ? ((err as PrismaLikeError).message as string).toLowerCase()
      : typeof err === "string"
        ? err.toLowerCase()
        : "";

  if (CONFLICT_ERROR_MESSAGES.some((needle) => message.includes(needle))) {
    return 409;
  }
  if (message.includes("invalid") || message.includes("validation")) {
    return 400;
  }
  return 500;
}

/** Status for a structured action result carrying an optional `conflict` flag. */
export function statusForActionResult(
  result: { ok: boolean; error?: string; conflict?: boolean },
): number {
  if (result.ok) return 200;
  if (result.conflict) return 409;
  return statusForError(result.error ?? "");
}
