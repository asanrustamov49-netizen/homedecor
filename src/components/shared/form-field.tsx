"use client";

import type { ReactNode } from "react";
import { Field } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { useErrorText } from "@/lib/i18n/use-error-text";

type FormFieldProps = {
  label: string;
  hint?: string;
  errorCode?: string;
  children: Parameters<typeof Field>[0]["children"];
};

export function FormField({ errorCode, ...props }: FormFieldProps) {
  const { fieldError } = useErrorText();
  return <Field {...props} error={fieldError(errorCode)} />;
}

export function FormError({ code }: { code?: string }): ReactNode {
  const { apiError } = useErrorText();
  return code ? <Notice tone="error">{apiError(code)}</Notice> : null;
}
