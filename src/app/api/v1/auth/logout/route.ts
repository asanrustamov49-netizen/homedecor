import { deleteSession } from "@/lib/auth/session";
import { routeHandler } from "@/lib/http/route-handler";

export const POST = routeHandler(async () => {
  await deleteSession();
  return new Response(null, { status: 204 });
});
