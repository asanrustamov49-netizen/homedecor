"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { FormError, FormField } from "@/components/shared/form-field";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { api } from "@/lib/http/client";
import { setFormError } from "@/lib/http/form-error";
import { Link } from "@/lib/i18n/navigation";
import { forgotPasswordSchema, resetPasswordSchema } from "../schemas";

export function ForgotPasswordForm() {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const { register, handleSubmit, setError, formState } = useForm<
    z.input<typeof forgotPasswordSchema>,
    unknown,
    z.output<typeof forgotPasswordSchema>
  >({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });
  const { errors, isSubmitting, isSubmitSuccessful } = formState;

  const onSubmit = handleSubmit(async ({ email }) => {
    try {
      await api.post("/auth/password/forgot", { email, locale });
    } catch (error) {
      setFormError(error, ["email"], setError);
    }
  });

  if (isSubmitSuccessful) {
    return <Notice>{t("letterSent")}</Notice>;
  }

  return (
    <form method="post" noValidate onSubmit={onSubmit} className="grid gap-5">
      <FormError code={errors.root?.message} />
      <FormField label={t("email")} errorCode={errors.email?.message}>
        {(control) => (
          <Input
            {...control}
            {...register("email")}
            type="email"
            autoComplete="email"
          />
        )}
      </FormField>
      <Button type="submit" disabled={isSubmitting}>
        {t("sendLetter")}
      </Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const t = useTranslations("Auth");
  const { register, handleSubmit, setError, formState } = useForm<
    z.input<typeof resetPasswordSchema>,
    unknown,
    z.output<typeof resetPasswordSchema>
  >({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "" },
  });
  const { errors, isSubmitting, isSubmitSuccessful } = formState;

  const onSubmit = handleSubmit(async ({ password }) => {
    const token = window.location.hash.slice(1);
    if (!token) {
      setError("root", { message: "invalid_reset_token" });
      return;
    }

    try {
      await api.post("/auth/password/reset", { token, password });
    } catch (error) {
      setFormError(error, ["password"], setError);
    }
  });

  if (isSubmitSuccessful) {
    return (
      <div className="grid gap-5">
        <Notice>{t("passwordChanged")}</Notice>
        <Button asChild>
          <Link href="/login">{t("login")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <form method="post" noValidate onSubmit={onSubmit} className="grid gap-5">
      <FormError code={errors.root?.message} />
      <FormField
        label={t("newPassword")}
        hint={t("passwordHint")}
        errorCode={errors.password?.message}
      >
        {(control) => (
          <PasswordInput
            {...control}
            {...register("password")}
            autoComplete="new-password"
          />
        )}
      </FormField>
      <Button type="submit" disabled={isSubmitting}>
        {t("savePassword")}
      </Button>
    </form>
  );
}
