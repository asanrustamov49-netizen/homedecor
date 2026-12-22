import { requireAdmin } from "@/lib/auth/access";
import { AppError } from "@/lib/http/app-error";
import { parseId } from "@/lib/http/params";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { imageOrderSchema } from "@/modules/product/admin-schemas";
import { addProductImage, reorderImages } from "@/modules/product/images";

type Context = RouteContext<"/api/v1/admin/products/[id]/images">;

export const POST = routeHandler<Context>(async (request, { params }) => {
  await requireAdmin();
  const productId = parseId((await params).id);
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");

  if (!(file instanceof File)) {
    throw new AppError("image_required", 400, "Нужен файл в поле file");
  }

  return Response.json(await addProductImage(productId, file), { status: 201 });
});

export const PATCH = routeHandler<Context>(async (request, { params }) => {
  await requireAdmin();
  const productId = parseId((await params).id);
  const { imageIds } = await readJson(request, imageOrderSchema);
  await reorderImages(productId, imageIds);
  return new Response(null, { status: 204 });
});
