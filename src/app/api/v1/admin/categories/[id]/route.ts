import { requireAdmin } from "@/lib/auth/access";
import { parseId } from "@/lib/http/params";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { categoryInputSchema } from "@/modules/catalog/admin-schemas";
import {
  deleteCategory,
  updateCategory,
} from "@/modules/catalog/manage-categories";

type Context = RouteContext<"/api/v1/admin/categories/[id]">;

export const PATCH = routeHandler<Context>(async (request, { params }) => {
  await requireAdmin();
  const id = parseId((await params).id);
  const input = await readJson(request, categoryInputSchema);
  return Response.json(await updateCategory(id, input));
});

export const DELETE = routeHandler<Context>(async (_request, { params }) => {
  await requireAdmin();
  await deleteCategory(parseId((await params).id));
  return new Response(null, { status: 204 });
});
