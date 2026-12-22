import { AppError } from "@/lib/http/app-error";
import { routeHandler } from "@/lib/http/route-handler";
import { getProductBySlug } from "@/modules/product/product";

export const GET = routeHandler(
  async (_request, { params }: RouteContext<"/api/v1/products/[slug]">) => {
    const product = await getProductBySlug((await params).slug);

    if (!product) {
      throw new AppError("not_found", 404, "Товар не найден");
    }

    return Response.json(product);
  },
);
