import { Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Input } from "@/components/ui/field";

type SearchFormProps = { defaultValue?: string; className?: string };

/** A plain GET form, so search works before JavaScript loads. */
export function SearchForm({ defaultValue, className }: SearchFormProps) {
  const t = useTranslations("Search");
  const locale = useLocale();

  return (
    <form action={`/${locale}/search`} role="search" className={className}>
      <div className="relative">
        <Input
          type="search"
          name="q"
          defaultValue={defaultValue}
          maxLength={100}
          aria-label={t("label")}
          placeholder={t("placeholder")}
          className="rounded-full pr-11 pl-4"
        />
        <button
          type="submit"
          aria-label={t("submit")}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center"
        >
          <Search aria-hidden className="size-4.5" strokeWidth={1.5} />
        </button>
      </div>
    </form>
  );
}
