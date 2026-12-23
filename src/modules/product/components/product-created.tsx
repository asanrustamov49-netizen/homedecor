"use client";

import { CircleCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import type { LocalizedText } from "@/lib/i18n/localized";
import { Link } from "@/lib/i18n/navigation";

export type CreatedProduct = {
  id: number;
  slug: string;
  name: LocalizedText;
  isActive: boolean;
  failedPhotos: number;
};

type ProductCreatedProps = {
  product: CreatedProduct;
  photoUrl?: string;
  onAgain: () => void;
  onClose: () => void;
};

export function ProductCreated({
  product,
  photoUrl,
  onAgain,
  onClose,
}: ProductCreatedProps) {
  const t = useTranslations("Admin");
  const locale = useLocale();

  return (
    <div className="grid flex-1 content-center justify-items-center gap-4 overflow-y-auto p-6 text-center">
      {photoUrl ? (
        <div className="relative size-48 overflow-hidden rounded-lg bg-muted">
          <Image
            src={photoUrl}
            alt=""
            fill
            unoptimized
            className="object-cover"
          />
        </div>
      ) : (
        <CircleCheck
          aria-hidden
          className="size-20 text-primary"
          strokeWidth={1.25}
        />
      )}
      <div role="status">
        <h3 className="text-2xl">{t("productAdded")}</h3>
        <p className="mt-1 wrap-anywhere text-muted-foreground">
          {product.name[locale]}
        </p>
      </div>
      {product.failedPhotos > 0 && (
        <Notice tone="error">
          {t("photosFailed", { count: product.failedPhotos })}
        </Notice>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" autoFocus onClick={onClose}>
          {t("done")}
        </Button>
        <Button type="button" variant="outline" onClick={onAgain}>
          {t("addAnother")}
        </Button>
      </div>
      <p className="flex flex-wrap justify-center gap-x-6 text-sm">
        <Link
          href={`/admin/products/${product.id}`}
          className="inline-flex min-h-11 items-center underline underline-offset-4"
        >
          {t("editProduct")}
        </Link>
        {product.isActive && (
          <Link
            href={`/product/${product.slug}`}
            className="inline-flex min-h-11 items-center underline underline-offset-4"
          >
            {t("openInShop")}
          </Link>
        )}
      </p>
    </div>
  );
}
