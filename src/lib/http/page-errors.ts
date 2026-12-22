import "server-only";
import { notFound } from "next/navigation";
import { AppError } from "./app-error";

/** Turns a 404 of a service into the 404 page. */
export async function orNotFound<Result>(
  load: () => Promise<Result>,
): Promise<Result> {
  try {
    return await load();
  } catch (error) {
    if (error instanceof AppError && error.status === 404) {
      notFound();
    }
    throw error;
  }
}
