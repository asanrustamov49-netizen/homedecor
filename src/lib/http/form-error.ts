import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "./client";

/** Shows a failed request next to the fields it names, otherwise above the form. */
export function setFormError<Values extends FieldValues>(
  error: unknown,
  fieldNames: Path<Values>[],
  setError: UseFormSetError<Values>,
): void {
  const { code, fields } =
    error instanceof ApiError ? error : new ApiError("network_error");
  const invalidNames = fieldNames.filter((name) => fields[name]?.length);

  for (const name of invalidNames) {
    setError(name, { message: fields[name][0] }, { shouldFocus: true });
  }

  if (invalidNames.length === 0) {
    setError("root", { message: code });
  }
}
