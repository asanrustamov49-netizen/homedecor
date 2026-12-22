import "server-only";
import { ipAddress } from "@vercel/functions";
import { query } from "@/lib/db";
import { AppError } from "@/lib/http/app-error";

type LimitedAction = "login" | "register" | "forgot" | "reset";

const WINDOW_MINUTES = 15;
const MAX_PER_EMAIL = 10;
const MAX_PER_IP = 50;

/**
 * Records the attempt first and counts after it, so parallel requests cannot
 * slip under the limit. The address is unknown outside of Vercel.
 */
export async function limitAttempts(
  request: Request,
  action: LimitedAction,
  email: string | null,
): Promise<void> {
  const ip = ipAddress(request) ?? null;

  await query(
    `DELETE FROM login_attempts
     WHERE created_at < now() - make_interval(mins => $1)`,
    [WINDOW_MINUTES],
  );
  await query(
    "INSERT INTO login_attempts (action, email, ip) VALUES ($1, $2, $3)",
    [action, email, ip],
  );
  const [counts] = await query<{ byEmail: number; byIp: number }>(
    `SELECT
       count(*) FILTER (WHERE email = $2) AS "byEmail",
       count(*) FILTER (WHERE ip = $3) AS "byIp"
     FROM login_attempts
     WHERE action = $1 AND (email = $2 OR ip = $3)`,
    [action, email, ip],
  );

  if (counts.byEmail > MAX_PER_EMAIL || counts.byIp > MAX_PER_IP) {
    throw new AppError(
      "too_many_attempts",
      429,
      `Слишком много попыток, повторите через ${WINDOW_MINUTES} минут`,
    );
  }
}

export async function clearAttempts(
  action: LimitedAction,
  email: string,
): Promise<void> {
  await query("DELETE FROM login_attempts WHERE action = $1 AND email = $2", [
    action,
    email,
  ]);
}
