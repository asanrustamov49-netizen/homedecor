/** PostgreSQL returns bigint as text. Money and counters are read as numbers. */
export function parseBigInt(value: string): number {
  const parsed = Number(value);

  if (!Number.isSafeInteger(parsed)) {
    throw new RangeError("Database bigint is outside the safe integer range");
  }

  return parsed;
}
