import { requireAdmin } from "@/lib/auth/access";
import { parseId } from "@/lib/http/params";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { productInputSchema } from "@/modules/product/admin-schemas";
import {
  archiveProduct,
  getEditableProduct,
  updateProduct,
} from "@/modules/product/manage-products";

type Context = RouteContext<"/api/v1/admin/products/[id]">;

export const PATCH = routeHandler<Context>(async (request, { params }) => {
  await requireAdmin();
  const id = parseId((await params).id);
  const input = await readJson(request, productInputSchema);
  await updateProduct(id, input);
  return Response.json(await getEditableProduct(id));
});

export const DELETE = routeHandler<Context>(async (_request, { params }) => {
  await requireAdmin();
  await archiveProduct(parseId((await params).id));
  return new Response(null, { status: 204 });
});
