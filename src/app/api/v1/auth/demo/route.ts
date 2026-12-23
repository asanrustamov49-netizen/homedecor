import { limitAttempts } from "@/lib/auth/rate-limit";
import { createSession } from "@/lib/auth/session";
import { AppError } from "@/lib/http/app-error";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { getDemoUser, isDemoLoginEnabled } from "@/modules/auth/demo";
import { demoLoginSchema } from "@/modules/auth/schemas";

export const POST = routeHandler(async (request) => {
  if (!isDemoLoginEnabled()) {
    throw new AppError("not_found", 404, "Страница не найдена");
  }

  const { role } = await readJson(request, demoLoginSchema);
  // Without an email: visitors share the account, so only the address counts.
  await limitAttempts(request, "login", null);
  const user = await getDemoUser(role);
  await createSession(user.id);

  return Response.json(user);
});
