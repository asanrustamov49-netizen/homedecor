import "server-only";
import { hashPassword } from "@/lib/auth/password";
import type { Role, User } from "@/lib/auth/session";
import { createToken } from "@/lib/auth/token";
import { query } from "@/lib/db";
import { getServerEnv } from "@/lib/env/server";

const DEMO_USERS: Record<Role, { name: string; email: string }> = {
  customer: { name: "Айбек Демо", email: "demo-customer@homedecor.invalid" },
  admin: { name: "Администратор Демо", email: "demo-admin@homedecor.invalid" },
};

/** Lets anyone in as an administrator, so it is off unless switched on. */
export function isDemoLoginEnabled(): boolean {
  return getServerEnv().DEMO_LOGIN === "true";
}

/** Creates the account on first use. Nobody knows its password. */
export async function getDemoUser(role: Role): Promise<User> {
  const { name, email } = DEMO_USERS[role];
  const find = () =>
    query<User>(
      "SELECT id, name, email, phone, role FROM users WHERE email = $1",
      [email],
    );
  const [existing] = await find();

  if (existing) {
    return existing;
  }

  await query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING`,
    [name, email, await hashPassword(createToken()), role],
  );
  const [created] = await find();
  return created;
}
