import "server-only";
import type { z } from "zod";
import type { User } from "@/lib/auth/session";
import { query } from "@/lib/db";
import type { profileSchema } from "./schemas";

export async function updateProfile(
  userId: number,
  profile: z.output<typeof profileSchema>,
): Promise<User> {
  const [user] = await query<User>(
    `UPDATE users SET name = $2, phone = $3, updated_at = now() WHERE id = $1
     RETURNING id, name, email, phone, role`,
    [userId, profile.name, profile.phone],
  );
  return user;
}
