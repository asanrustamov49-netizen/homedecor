import { z } from "zod";
import { phoneSchema } from "@/lib/utils/phone";
import { nameSchema } from "@/modules/auth/schemas";

export const profileSchema = z.object({
  name: nameSchema,
  // An empty field removes the phone.
  phone: z.union([
    z.literal("").transform(() => null),
    z.null(),
    phoneSchema,
  ]),
});
