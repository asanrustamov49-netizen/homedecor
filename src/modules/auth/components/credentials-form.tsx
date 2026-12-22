"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { FormError, FormField } from "@/components/shared/form-field";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { api } from "@/lib/http/client";
import { setFormError } from "@/lib/http/form-error";
import { mergeGuestData } from "@/modules/cart/merge-guest-data";
import { loginSchema, registerSchema } from "../schemas";

/** A full page load drops everything the browser rendered for a guest. */
function openPage(locale: string, path: string) {
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`/${locale}${path}`);
}

export function LoginForm({ nextPath }: { nextPath: string }) {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const { register, handleSubmit, setError, formState } = useForm<
    z.input<typeof loginSchema>,
    unknown,
    z.output<typeof loginSchema>
  >({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const { errors, isSubmitting, isSubmitSuccessful } = formState;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await api.post("/auth/login", values);
      await mergeGuestData();
      openPage(locale, nextPath);
    } catch (error) {
      setFormError(error, ["email", "password"], setError);
    }
  });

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
      <FormField label={t("password")} errorCode={errors.password?.message}>
        {(control) => (
          <PasswordInput
            {...control}
            {...register("password")}
            autoComplete="current-password"
          />
        )}
      </FormField>
      <Button type="submit" disabled={isSubmitting || isSubmitSuccessful}>
        {t("login")}
      </Button>
    </form>
  );
}

export function RegisterForm({ nextPath }: { nextPath: string }) {
  const t = useTranslations("Auth");
  const locale = useLocale();
  const { register, handleSubmit, setError, formState } = useForm<
    z.input<typeof registerSchema>,
    unknown,
    z.output<typeof registerSchema>
  >({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });
  const { errors, isSubmitting, isSubmitSuccessful } = formState;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await api.post("/auth/register", values);
      await mergeGuestData();
      openPage(locale, nextPath);
    } catch (error) {
      setFormError(error, ["name", "email", "password"], setError);
    }
  });

  return (
    <form method="post" noValidate onSubmit={onSubmit} className="grid gap-5">
      <FormError code={errors.root?.message} />
      <FormField label={t("name")} errorCode={errors.name?.message}>
        {(control) => (
          <Input {...control} {...register("name")} autoComplete="name" />
        )}
      </FormField>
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
      <FormField
        label={t("password")}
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
      <Button type="submit" disabled={isSubmitting || isSubmitSuccessful}>
        {t("register")}
      </Button>
    </form>
  );
}
