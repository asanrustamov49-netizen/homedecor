import { requireAdmin } from "@/lib/auth/access";
import { paginationSchema } from "@/lib/http/pagination";
import { routeHandler } from "@/lib/http/route-handler";
import { listOrders } from "@/modules/orders/orders";
import { adminOrderFiltersSchema } from "@/modules/orders/schemas";

export const GET = routeHandler(async (request) => {
  await requireAdmin();
  const params = Object.fromEntries(new URL(request.url).searchParams);
  return Response.json(
    await listOrders(
      adminOrderFiltersSchema.parse(params),
      paginationSchema.parse(params),
    ),
  );
});
