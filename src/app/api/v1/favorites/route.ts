import { requireUser } from "@/lib/auth/access";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { addFavorites, getFavorites } from "@/modules/favorites/favorites";
import { productIdsSchema } from "@/modules/favorites/schemas";

export const GET = routeHandler(async () => {
  const user = await requireUser();
  return Response.json(await getFavorites(user.id));
});

export const POST = routeHandler(async (request) => {
  const user = await requireUser();
  const { productIds } = await readJson(request, productIdsSchema);
  await addFavorites(user.id, productIds);
  return Response.json(await getFavorites(user.id));
});
