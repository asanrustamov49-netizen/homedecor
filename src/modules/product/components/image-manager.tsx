"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { ConfirmButton } from "@/components/shared/confirm-button";
import { FormError } from "@/components/shared/form-field";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { api, ApiError } from "@/lib/http/client";
import { MAX_IMAGE_BYTES } from "../image-limits";
import type { EditableProduct } from "../manage-products";
import type { ProductImage } from "../product";

type ImageManagerProps = {
  product: Pick<EditableProduct, "id" | "images" | "variants">;
};

export function ImageManager({ product }: ImageManagerProps) {
  const t = useTranslations("Admin");
  const colorName = useTranslations("Colors");
  const inputId = useId();
  const [images, setImages] = useState(product.images);
  const [progress, setProgress] = useState<number>();
  const [isBusy, setIsBusy] = useState(false);
  const [errorCode, setErrorCode] = useState<string>();

  /** Shows the new list at once and puts the old one back after a failure. */
  async function change(next: ProductImage[], send: () => Promise<unknown>) {
    const previous = images;
    setImages(next);
    setIsBusy(true);
    setErrorCode(undefined);
    try {
      await send();
    } catch (error) {
      setImages(previous);
      setErrorCode(error instanceof ApiError ? error.code : "network_error");
    }
    setIsBusy(false);
  }

  async function upload(files: File[]) {
    setIsBusy(true);
    setErrorCode(undefined);
    try {
      for (const [index, file] of files.entries()) {
        if (file.size > MAX_IMAGE_BYTES) {
          throw new ApiError("image_too_large");
        }
        const body = new FormData();
        body.append("file", file);
        const { data } = await api.post<ProductImage>(
          `/admin/products/${product.id}/images`,
          body,
          {
            timeout: 120_000,
            onUploadProgress: ({ progress: sent = 0 }) =>
              setProgress(Math.round(((index + sent) / files.length) * 100)),
          },
        );
        setImages((current) => [...current, data]);
      }
    } catch (error) {
      setErrorCode(error instanceof ApiError ? error.code : "network_error");
    }
    setProgress(undefined);
    setIsBusy(false);
  }

  function move(index: number, step: -1 | 1) {
    const next = [...images];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    void change(next, () =>
      api.patch(`/admin/products/${product.id}/images`, {
        imageIds: next.map((image) => image.id),
      }),
    );
  }

  function bind(image: ProductImage, variantId: number | null) {
    void change(
      images.map((item) =>
        item.id === image.id ? { ...item, variantId } : item,
      ),
      () => api.patch(`/admin/images/${image.id}`, { variantId }),
    );
  }

  return (
    <section className="grid gap-5">
      <h2 className="text-xl">{t("photos")}</h2>
      <FormError code={errorCode} />
      <ul className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {images.map((image, index) => {
          const number = index + 1;
          return (
            <li key={image.id} className="grid content-start gap-2">
              <div className="relative aspect-4/3 overflow-hidden bg-muted">
                <Photo
                  src={image.url}
                  alt={t("photoNumber", { number })}
                  sizes="(min-width: 1024px) 25vw, 50vw"
                />
              </div>
              <Select
                aria-label={t("photoVariant", { number })}
                value={image.variantId ?? ""}
                disabled={isBusy}
                onChange={({ target }) =>
                  bind(image, target.value ? Number(target.value) : null)
                }
              >
                <option value="">{t("allVariants")}</option>
                {product.variants.map((variant) => (
                  <option key={variant.id} value={variant.id}>
                    {colorName(variant.color)}, {variant.sku}
                  </option>
                ))}
              </Select>
              <div className="flex items-center">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t("moveEarlier", { number })}
                  data-hint={t("moveEarlier", { number })}
                  disabled={isBusy || index === 0}
                  onClick={() => move(index, -1)}
                >
                  <ArrowLeft aria-hidden className="size-4" strokeWidth={1.5} />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t("moveLater", { number })}
                  data-hint={t("moveLater", { number })}
                  disabled={isBusy || index === images.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowRight
                    aria-hidden
                    className="size-4"
                    strokeWidth={1.5}
                  />
                </Button>
                <ConfirmButton
                  variant="ghost"
                  size="small"
                  className="ml-auto"
                  aria-label={t("deletePhoto", { number })}
                  disabled={isBusy}
                  title={t("deletePhotoTitle")}
                  text={t("deletePhotoText")}
                  confirmLabel={t("delete")}
                  onConfirm={() =>
                    void change(
                      images.filter((item) => item.id !== image.id),
                      () => api.delete(`/admin/images/${image.id}`),
                    )
                  }
                >
                  {t("delete")}
                </ConfirmButton>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="grid justify-items-start gap-2">
        <label htmlFor={inputId} className="text-sm font-medium">
          {t("addPhotos")}
        </label>
        <input
          id={inputId}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif"
          disabled={isBusy}
          onChange={({ target }) => {
            const files = [...(target.files ?? [])];
            target.value = "";
            void upload(files);
          }}
          className="max-w-full text-sm file:mr-4 file:min-h-11 file:cursor-pointer file:rounded-full file:border file:border-solid file:border-input file:bg-card file:px-6 file:font-medium file:transition-colors hover:file:border-primary hover:file:bg-accent"
        />
        <p className="text-sm text-muted-foreground">{t("photoHint")}</p>
        {progress !== undefined && (
          <progress
            aria-label={t("uploading")}
            value={progress}
            max={100}
            className="w-64 max-w-full accent-primary"
          />
        )}
      </div>
    </section>
  );
}
