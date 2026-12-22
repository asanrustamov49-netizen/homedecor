import { after } from "next/server";
import { limitAttempts } from "@/lib/auth/rate-limit";
import { getEmailTransport } from "@/lib/email";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { createResetLetter } from "@/modules/auth/password-reset";
import { forgotPasswordRequestSchema } from "@/modules/auth/schemas";

export const POST = routeHandler(async (request) => {
  const { email, locale } = await readJson(
    request,
    forgotPasswordRequestSchema,
  );
  const sendEmail = getEmailTransport();
  await limitAttempts(request, "forgot", email);

  // Runs after the response: its time must not tell whether the email exists.
  after(async () => {
    try {
      const letter = await createResetLetter(email, locale);
      if (letter) {
        await sendEmail(letter);
      }
    } catch (error) {
      console.error(
        "Password reset letter was not sent:",
        error instanceof Error ? error.message : typeof error,
      );
    }
  });

  return new Response(null, { status: 204 });
});
