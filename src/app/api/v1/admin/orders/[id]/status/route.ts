import { requireAdmin } from "@/lib/auth/access";
import { parseId } from "@/lib/http/params";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { changeOrderStatus } from "@/modules/orders/change-status";
import { orderStatusSchema } from "@/modules/orders/schemas";

export const PATCH = routeHandler<
  RouteContext<"/api/v1/admin/orders/[id]/status">
>(async (request, { params }) => {
  const admin = await requireAdmin();
  const orderId = parseId((await params).id);
  const { status } = await readJson(request, orderStatusSchema);
  return Response.json(await changeOrderStatus(orderId, status, admin.id));
});
