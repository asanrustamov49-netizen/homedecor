import { requireAdmin } from "@/lib/auth/access";
import { parseId } from "@/lib/http/params";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { imageVariantSchema } from "@/modules/product/admin-schemas";
import { deleteImage, setImageVariant } from "@/modules/product/images";

type Context = RouteContext<"/api/v1/admin/images/[id]">;

export const PATCH = routeHandler<Context>(async (request, { params }) => {
  await requireAdmin();
  const imageId = parseId((await params).id);
  const { variantId } = await readJson(request, imageVariantSchema);
  return Response.json(await setImageVariant(imageId, variantId));
});

export const DELETE = routeHandler<Context>(async (_request, { params }) => {
  await requireAdmin();
  await deleteImage(parseId((await params).id));
  return new Response(null, { status: 204 });
});
