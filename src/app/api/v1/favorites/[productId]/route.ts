import { requireUser } from "@/lib/auth/access";
import { parseId } from "@/lib/http/params";
import { routeHandler } from "@/lib/http/route-handler";
import { getFavorites, removeFavorite } from "@/modules/favorites/favorites";

export const DELETE = routeHandler<
  RouteContext<"/api/v1/favorites/[productId]">
>(async (_request, { params }) => {
  const user = await requireUser();
  await removeFavorite(user.id, parseId((await params).productId));
  return Response.json(await getFavorites(user.id));
});
