"use client";

import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/field";

export function PasswordInput(props: ComponentProps<typeof Input>) {
  const t = useTranslations("Auth");
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? EyeOff : Eye;

  return (
    <div className="relative">
      <Input
        {...props}
        type={isVisible ? "text" : "password"}
        className="pr-11"
      />
      <button
        type="button"
        aria-label={isVisible ? t("hidePassword") : t("showPassword")}
        data-hint={isVisible ? t("hidePassword") : t("showPassword")}
        onClick={() => setIsVisible(!isVisible)}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center"
      >
        <Icon aria-hidden className="size-4.5" strokeWidth={1.5} />
      </button>
    </div>
  );
}
