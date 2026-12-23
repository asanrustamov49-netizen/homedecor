"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { FormError, FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import type { User } from "@/lib/auth/session";
import { api } from "@/lib/http/client";
import { setFormError } from "@/lib/http/form-error";
import { useRouter } from "@/lib/i18n/navigation";
import { profileSchema } from "../schemas";

export function ProfileForm({ user }: { user: User }) {
  const t = useTranslations("Account");
  const router = useRouter();
  const [isSaved, setIsSaved] = useState(false);
  const { register, handleSubmit, setError, reset, formState } = useForm<
    z.input<typeof profileSchema>,
    unknown,
    z.output<typeof profileSchema>
  >({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, phone: user.phone ?? "" },
  });
  const { errors, isSubmitting } = formState;

  const onSubmit = handleSubmit(async (values) => {
    setIsSaved(false);
    try {
      const { data } = await api.patch<User>("/account/profile", values);
      reset({ name: data.name, phone: data.phone ?? "" });
      setIsSaved(true);
      // The card next to the form shows the name too.
      router.refresh();
    } catch (error) {
      setFormError(error, ["name", "phone"], setError);
    }
  });

  return (
    <form
      method="post"
      noValidate
      onSubmit={onSubmit}
      className="grid items-start gap-5 sm:grid-cols-2 [&>[role]]:col-span-full"
    >
      <FormError code={errors.root?.message} />
      {isSaved && <Notice>{t("saved")}</Notice>}
      <FormField label={t("name")} errorCode={errors.name?.message}>
        {(control) => (
          <Input {...control} {...register("name")} autoComplete="name" />
        )}
      </FormField>
      <FormField
        label={t("phone")}
        hint={t("phoneHint")}
        errorCode={errors.phone?.message}
      >
        {(control) => (
          <Input
            {...control}
            {...register("phone")}
            type="tel"
            autoComplete="tel"
          />
        )}
      </FormField>
      <FormField label={t("email")} hint={t("emailHint")}>
        {(control) => <Input {...control} value={user.email} readOnly />}
      </FormField>
      <Button
        type="submit"
        disabled={isSubmitting}
        className="col-span-full justify-self-start"
      >
        {t("save")}
      </Button>
    </form>
  );
}
