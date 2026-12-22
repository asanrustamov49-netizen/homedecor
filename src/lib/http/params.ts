import "server-only";
import { AppError } from "./app-error";

/** An id from the address. Anything else than a positive integer is a 404. */
export function parseId(value: string): number {
  const id = /^\d{1,15}$/.test(value) ? Number(value) : 0;

  if (id === 0) {
    throw new AppError("not_found", 404, "Не найдено");
  }

  return id;
}
