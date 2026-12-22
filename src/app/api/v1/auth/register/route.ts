import { limitAttempts } from "@/lib/auth/rate-limit";
import { createSession } from "@/lib/auth/session";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { registerSchema } from "@/modules/auth/schemas";
import { registerUser } from "@/modules/auth/users";

export const POST = routeHandler(async (request) => {
  const input = await readJson(request, registerSchema);
  await limitAttempts(request, "register", input.email);
  const user = await registerUser(input);
  await createSession(user.id);

  return Response.json(user, { status: 201 });
});
