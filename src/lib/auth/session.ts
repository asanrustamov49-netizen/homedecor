import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { query } from "@/lib/db";
import { createToken, hashToken } from "./token";

const COOKIE_NAME = "homedecor_session";
const SESSION_DAYS = 30;

export type Role = "customer" | "admin";

/** The signed-in user without the password hash. */
export type User = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: Role;
};

export async function createSession(userId: number): Promise<void> {
  const cookieStore = await cookies();
  const previousToken = cookieStore.get(COOKIE_NAME)?.value;
  const token = createToken();

  await query(
    `DELETE FROM sessions
     WHERE token_hash = $1 OR (user_id = $2 AND expires_at <= now())`,
    [previousToken ? hashToken(previousToken) : null, userId],
  );
  await query(
    `INSERT INTO sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, now() + make_interval(days => $3))`,
    [hashToken(token), userId, SESSION_DAYS],
  );

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (token) {
    await query("DELETE FROM sessions WHERE token_hash = $1", [
      hashToken(token),
    ]);
  }

  cookieStore.delete(COOKIE_NAME);
}

/** Reads the session once per request. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const [user] = await query<User>(
    `SELECT u.id, u.name, u.email, u.phone, u.role
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [hashToken(token)],
  );

  return user ?? null;
});
