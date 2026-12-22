import "server-only";
import type { z } from "zod";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import type { User } from "@/lib/auth/session";
import { query } from "@/lib/db";
import { AppError } from "@/lib/http/app-error";
import type { loginSchema, registerSchema } from "./schemas";

const USER_COLUMNS = "id, name, email, phone, role";

export async function registerUser(
  input: z.output<typeof registerSchema>,
): Promise<User> {
  const [user] = await query<User>(
    `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING
     RETURNING ${USER_COLUMNS}`,
    [input.name, input.email, await hashPassword(input.password)],
  );

  if (!user) {
    throw new AppError("email_taken", 409, "Этот email уже зарегистрирован", {
      email: ["email_taken"],
    });
  }

  return user;
}

export async function checkCredentials(
  input: z.output<typeof loginSchema>,
): Promise<User> {
  const [row] = await query<User & { passwordHash: string }>(
    `SELECT ${USER_COLUMNS}, password_hash AS "passwordHash"
     FROM users WHERE email = $1`,
    [input.email],
  );
  const isValid = await verifyPassword(input.password, row?.passwordHash);

  if (!row || !isValid) {
    throw new AppError("invalid_credentials", 401, "Неверный email или пароль");
  }

  const { id, name, email, phone, role } = row;
  return { id, name, email, phone, role };
}
