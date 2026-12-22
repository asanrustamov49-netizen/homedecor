import { requireAdmin } from "@/lib/auth/access";
import { paginationSchema } from "@/lib/http/pagination";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { productInputSchema } from "@/modules/product/admin-schemas";
import {
  createProduct,
  listAdminProducts,
} from "@/modules/product/manage-products";

export const GET = routeHandler(async (request) => {
  await requireAdmin();
  const { searchParams } = new URL(request.url);
  const pagination = paginationSchema.parse(Object.fromEntries(searchParams));
  const q = (searchParams.get("q") ?? "").trim().slice(0, 100);
  return Response.json(await listAdminProducts(q, pagination));
});

export const POST = routeHandler(async (request) => {
  await requireAdmin();
  const input = await readJson(request, productInputSchema);
  return Response.json(await createProduct(input), { status: 201 });
});
