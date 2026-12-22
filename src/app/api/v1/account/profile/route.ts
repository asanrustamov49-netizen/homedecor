import { requireUser } from "@/lib/auth/access";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { updateProfile } from "@/modules/account/profile";
import { profileSchema } from "@/modules/account/schemas";

export const GET = routeHandler(async () => Response.json(await requireUser()));

export const PATCH = routeHandler(async (request) => {
  const user = await requireUser();
  const profile = await readJson(request, profileSchema);
  return Response.json(await updateProfile(user.id, profile));
});
