import "server-only";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { AppError, type ErrorFields } from "./app-error";
import { assertSameOrigin } from "./same-origin";

type RouteHandler<Context> = (
  request: Request,
  context: Context,
) => Promise<Response>;

export function routeHandler<Context>(
  handler: RouteHandler<Context>,
): RouteHandler<Context> {
  return async (request, context) => {
    try {
      assertSameOrigin(request);
      return await handler(request, context);
    } catch (error) {
      // Next.js uses thrown values for redirects, 404 and prerendering.
      unstable_rethrow(error);
      return errorResponse(error);
    }
  };
}

export async function readJson<Schema extends z.ZodType>(
  request: Request,
  schema: Schema,
): Promise<z.output<Schema>> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    throw new AppError("invalid_json", 400, "Тело запроса — не JSON");
  }

  return schema.parse(body);
}

function errorResponse(error: unknown): Response {
  const appError = toAppError(error);

  return Response.json(
    {
      error: {
        code: appError.code,
        message: appError.message,
        fields: appError.fields,
      },
    },
    { status: appError.status },
  );
}

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof z.ZodError) {
    return new AppError(
      "validation_error",
      400,
      "Неверные данные запроса",
      collectFields(error),
    );
  }

  logUnexpectedError(error);
  return new AppError("internal_error", 500, "Внутренняя ошибка сервера");
}

function collectFields(error: z.ZodError): ErrorFields {
  const fields: ErrorFields = {};

  for (const issue of error.issues) {
    const name = issue.path.join(".") || "_root";
    (fields[name] ??= []).push(issue.message);
  }

  return fields;
}

// PostgreSQL errors carry row values in `detail`, so only the stack is logged.
function logUnexpectedError(error: unknown) {
  console.error(
    "Unexpected error:",
    error instanceof Error ? (error.stack ?? error.message) : typeof error,
  );
}
