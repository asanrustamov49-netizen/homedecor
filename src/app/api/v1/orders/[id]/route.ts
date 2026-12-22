import { requireUser } from "@/lib/auth/access";
import { parseId } from "@/lib/http/params";
import { routeHandler } from "@/lib/http/route-handler";
import { getOrder } from "@/modules/orders/orders";

export const GET = routeHandler<RouteContext<"/api/v1/orders/[id]">>(
  async (_request, { params }) => {
    const user = await requireUser();
    const orderId = parseId((await params).id);
    return Response.json(await getOrder(orderId, { userId: user.id }));
  },
);
