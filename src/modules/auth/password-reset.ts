import "server-only";
import { siteConfig } from "@/config/site";
import { hashPassword } from "@/lib/auth/password";
import { createToken, hashToken } from "@/lib/auth/token";
import { query, withTransaction } from "@/lib/db";
import type { EmailMessage } from "@/lib/email";
import { AppError } from "@/lib/http/app-error";
import type { Locale } from "@/lib/i18n/localized";

const TOKEN_MINUTES = 30;

const LETTERS: Record<Locale, (link: string) => Omit<EmailMessage, "to">> = {
  ru: (link) => ({
    subject: "Сброс пароля в HomeDecor",
    text: `Чтобы задать новый пароль, откройте ссылку:\n${link}\n\nСсылка действует ${TOKEN_MINUTES} минут. Если вы не просили сбросить пароль, ничего не делайте.`,
  }),
  ky: (link) => ({
    subject: "HomeDecor: сырсөздү калыбына келтирүү",
    text: `Жаңы сырсөз коюу үчүн шилтемени ачыңыз:\n${link}\n\nШилтеме ${TOKEN_MINUTES} мүнөт иштейт. Эгер сиз сурабасаңыз, эч нерсе кылбаңыз.`,
  }),
};

/** Returns null for an unknown email. The caller must not reveal it. */
export async function createResetLetter(
  email: string,
  locale: Locale,
): Promise<EmailMessage | null> {
  const token = createToken();
  const created = await query(
    `INSERT INTO password_reset_tokens (token_hash, user_id, expires_at)
     SELECT $1, id, now() + make_interval(mins => $3) FROM users WHERE email = $2
     RETURNING user_id`,
    [hashToken(token), email, TOKEN_MINUTES],
  );

  if (created.length === 0) {
    return null;
  }

  // The part after # is not sent to servers and does not get into their logs.
  const link = `${siteConfig.url}/${locale}/reset-password#${token}`;
  return { to: email, ...LETTERS[locale](link) };
}

/** Sets the password and signs the user out on every device. */
export async function resetPassword(
  token: string,
  password: string,
): Promise<void> {
  const passwordHash = await hashPassword(password);

  await withTransaction(async (client) => {
    const { rows } = await client.query<{ userId: number }>(
      `DELETE FROM password_reset_tokens
       WHERE token_hash = $1 AND expires_at > now()
       RETURNING user_id AS "userId"`,
      [hashToken(token)],
    );

    if (rows.length === 0) {
      throw new AppError(
        "invalid_reset_token",
        400,
        "Ссылка устарела или уже использована",
      );
    }

    const [{ userId }] = rows;
    await client.query(
      "UPDATE users SET password_hash = $2, updated_at = now() WHERE id = $1",
      [userId, passwordHash],
    );
    await client.query("DELETE FROM password_reset_tokens WHERE user_id = $1", [
      userId,
    ]);
    await client.query("DELETE FROM sessions WHERE user_id = $1", [userId]);
  });
}
