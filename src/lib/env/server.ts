import "server-only";
import { z } from "zod";

// A copied .env.example leaves unused variables empty.
function optional<Schema extends z.ZodType>(schema: Schema) {
  return z.preprocess((value) => value || undefined, schema.optional());
}

const serverEnvSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  DEMO_LOGIN: optional(z.enum(["true", "false"])),
  EMAIL_TRANSPORT: optional(z.literal("local")),
  RESEND_API_KEY: optional(z.string()),
  EMAIL_FROM: optional(z.string()),
  IMAGE_STORAGE: optional(z.literal("local")),
  BLOB_READ_WRITE_TOKEN: optional(z.string()),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseServerEnv(
  source: Record<string, string | undefined>,
): ServerEnv {
  const result = serverEnvSchema.safeParse(source);

  if (!result.success) {
    const names = result.error.issues.map((issue) => issue.path.join("."));
    throw new Error(
      `Missing or invalid environment variables: ${names.join(", ")}. See .env.example.`,
    );
  }

  return result.data;
}

let cachedEnv: ServerEnv | undefined;

export function getServerEnv(): ServerEnv {
  cachedEnv ??= parseServerEnv(process.env);
  return cachedEnv;
}
