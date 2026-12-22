import "server-only";
import { DatabaseError } from "pg";

/** The name of the unique constraint that rejected a query. */
export function getUniqueViolation(error: unknown): string | undefined {
  return error instanceof DatabaseError && error.code === "23505"
    ? error.constraint
    : undefined;
}

/** True when other rows still refer to the row that is being deleted. */
export function isReferencedError(error: unknown): boolean {
  // 23001 is used for ON DELETE RESTRICT since PostgreSQL 18.
  return (
    error instanceof DatabaseError &&
    ["23503", "23001"].includes(error.code ?? "")
  );
}
