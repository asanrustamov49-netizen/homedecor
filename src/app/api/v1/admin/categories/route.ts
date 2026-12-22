import { requireAdmin } from "@/lib/auth/access";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { categoryInputSchema } from "@/modules/catalog/admin-schemas";
import {
  createCategory,
  listAllCategories,
} from "@/modules/catalog/manage-categories";

export const GET = routeHandler(async () => {
  await requireAdmin();
  return Response.json(await listAllCategories());
});

export const POST = routeHandler(async (request) => {
  await requireAdmin();
  const input = await readJson(request, categoryInputSchema);
  return Response.json(await createCategory(input), { status: 201 });
});
