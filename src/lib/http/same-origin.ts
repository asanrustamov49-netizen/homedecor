import "server-only";
import { AppError } from "./app-error";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

/** CSRF protection: browsers always send Origin with a changing request. */
export function assertSameOrigin(request: Request): void {
  if (SAFE_METHODS.includes(request.method)) {
    return;
  }

  const origin = request.headers.get("origin");
  const host = request.headers.get("host") ?? new URL(request.url).host;

  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
    throw new AppError("invalid_origin", 403, "Запрос с другого сайта");
  }
}
