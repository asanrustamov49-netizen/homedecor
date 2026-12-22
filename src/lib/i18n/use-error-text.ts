import { useTranslations } from "next-intl";
import type messages from "./messages/ru.json";

type ValidationCode = keyof typeof messages.Validation;
type ApiErrorCode = keyof typeof messages.ApiErrors;

/** Turns error codes of Zod schemas and of the API into texts. */
export function useErrorText() {
  const validation = useTranslations("Validation");
  const apiErrors = useTranslations("ApiErrors");

  return {
    fieldError: (code: string | undefined) =>
      code === undefined
        ? undefined
        : validation.has(code as ValidationCode)
          ? validation(code as ValidationCode)
          : validation("invalid"),
    apiError: (code: string) =>
      apiErrors.has(code as ApiErrorCode)
        ? apiErrors(code as ApiErrorCode)
        : apiErrors("internal_error"),
  };
}
