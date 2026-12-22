import { requireUser } from "@/lib/auth/access";
import { routeHandler } from "@/lib/http/route-handler";

export const GET = routeHandler(async () => Response.json(await requireUser()));
