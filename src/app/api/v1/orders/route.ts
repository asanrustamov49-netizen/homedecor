import { z } from "zod";
import { requireUser } from "@/lib/auth/access";
import { AppError } from "@/lib/http/app-error";
import { paginationSchema } from "@/lib/http/pagination";
import { readJson, routeHandler } from "@/lib/http/route-handler";
import { createOrder } from "@/modules/orders/create-order";
import { listOrders } from "@/modules/orders/orders";
import { createOrderSchema } from "@/modules/orders/schemas";

export const GET = routeHandler(async (request) => {
  const user = await requireUser();
  const { searchParams } = new URL(request.url);
  const pagination = paginationSchema.parse(Object.fromEntries(searchParams));
  return Response.json(await listOrders({ userId: user.id }, pagination));
});

export const POST = routeHandler(async (request) => {
  const user = await requireUser();
  const key = z.uuid().safeParse(request.headers.get("idempotency-key"));

  if (!key.success) {
    throw new AppError(
      "invalid_idempotency_key",
      400,
      "Нужен заголовок Idempotency-Key с UUID",
    );
  }

  const input = await readJson(request, createOrderSchema);
  const { order, isNew } = await createOrder(user.id, input, key.data);
  return Response.json(order, { status: isNew ? 201 : 200 });
});
