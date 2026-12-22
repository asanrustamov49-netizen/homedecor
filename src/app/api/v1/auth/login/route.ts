import { clearAttempts, limitAttempts } from "@/lib/auth/rate-limit";
import { createSession } from "@/lib/auth/session";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { loginSchema } from "@/modules/auth/schemas";
import { checkCredentials } from "@/modules/auth/users";

export const POST = routeHandler(async (request) => {
  const input = await readJson(request, loginSchema);
  await limitAttempts(request, "login", input.email);
  const user = await checkCredentials(input);
  await clearAttempts("login", input.email);
  await createSession(user.id);

  return Response.json(user);
});
