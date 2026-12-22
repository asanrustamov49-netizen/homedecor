import { requireAdmin } from "@/lib/auth/access";
import { parseId } from "@/lib/http/params";
import { routeHandler } from "@/lib/http/route-handler";
import { getOrder } from "@/modules/orders/orders";

export const GET = routeHandler<RouteContext<"/api/v1/admin/orders/[id]">>(
  async (_request, { params }) => {
    await requireAdmin();
    return Response.json(await getOrder(parseId((await params).id)));
  },
);
