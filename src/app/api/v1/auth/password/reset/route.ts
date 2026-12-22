import { limitAttempts } from "@/lib/auth/rate-limit";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { resetPassword } from "@/modules/auth/password-reset";
import { resetPasswordRequestSchema } from "@/modules/auth/schemas";

export const POST = routeHandler(async (request) => {
  const { token, password } = await readJson(
    request,
    resetPasswordRequestSchema,
  );
  await limitAttempts(request, "reset", null);
  await resetPassword(token, password);

  return new Response(null, { status: 204 });
});
