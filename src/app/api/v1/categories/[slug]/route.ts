import { AppError } from "@/lib/http/app-error";
import { routeHandler } from "@/lib/http/route-handler";
import { getCategoryBySlug } from "@/modules/catalog/categories";

export const GET = routeHandler(
  async (_request, { params }: RouteContext<"/api/v1/categories/[slug]">) => {
    const category = await getCategoryBySlug((await params).slug);

    if (!category) {
      throw new AppError("not_found", 404, "Категория не найдена");
    }

    return Response.json(category);
  },
);
