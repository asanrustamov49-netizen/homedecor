"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "cn";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
} from "react";
import { useForm, type Path } from "react-hook-form";
import type { FormDialogControls } from "@/components/shared/form-dialog";
import { FormError } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/http/client";
import { setFormError } from "@/lib/http/form-error";
import { useRouter } from "@/lib/i18n/navigation";
import { useUnsavedWarning } from "@/lib/utils/use-unsaved-warning";
import type { AdminCategory } from "@/modules/catalog/manage-categories";
import type { ProductInput } from "../admin-schemas";
import {
  EMPTY_PRODUCT,
  productFormSchema,
  type ProductFormValues,
} from "../product-form-schema";
import { suggestSku, suggestSlug } from "../suggest";
import { CategoryTiles } from "./category-tiles";
import { DescriptionFields, DetailFields, NameFields } from "./product-fields";
import { PhotoPicker, usePickedPhotos } from "./photo-picker";
import { ProductCreated, type CreatedProduct } from "./product-created";
import { ProductPreview } from "./product-preview";
import { VariantFields } from "./variant-fields";

type Step = {
  label: "stepMain" | "stepPrice" | "stepDetails";
  fields: Path<ProductFormValues>[];
};

const STEPS: Step[] = [
  { label: "stepMain", fields: ["name", "slug", "categoryId"] },
  { label: "stepPrice", fields: ["variants"] },
  { label: "stepDetails", fields: [] },
];
const LAST_STEP = STEPS.length - 1;

/** The second click of a double click must not press the button of a new step. */
function ignoreDoubleClick(event: MouseEvent) {
  if (event.detail > 1) {
    event.preventDefault();
  }
}

type NewProductFormProps = FormDialogControls & {
  categories: AdminCategory[];
};

/** Three short steps instead of one long form. */
export function NewProductForm({
  categories,
  close,
  setDirty,
}: NewProductFormProps) {
  const t = useTranslations("Admin");
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [sentPhotos, setSentPhotos] = useState<number>();
  const [created, setCreated] = useState<CreatedProduct>();
  const { photos, addPhotos, removePhoto, clearPhotos, photoError } =
    usePickedPhotos();
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const form = useForm<ProductFormValues, unknown, ProductInput>({
    resolver: zodResolver(productFormSchema),
    defaultValues: EMPTY_PRODUCT,
  });
  const { register, setValue, getValues, setError, reset, formState } = form;
  const { errors, isDirty, isSubmitting } = formState;
  const isUnsaved = !created && (isDirty || photos.length > 0);
  useUnsavedWarning(isUnsaved, t("leaveQuestion"));
  useEffect(() => setDirty(isUnsaved), [isUnsaved, setDirty]);

  // A new step is read from its top.
  useEffect(() => stepHeading.current?.focus(), [step]);

  /** The address follows the name until somebody writes their own. */
  function followName(name: string) {
    if (!formState.dirtyFields.slug || getValues("slug") === "") {
      setValue("slug", suggestSlug(name));
    }
  }

  async function goNext() {
    if (!(await form.trigger(STEPS[step].fields, { shouldFocus: true }))) {
      return;
    }
    if (step === 0 && getValues("variants.0.sku") === "") {
      setValue("variants.0.sku", suggestSku(getValues("slug"), []));
    }
    setStep(step + 1);
  }

  /** The product exists already, so a failed photo does not stop the others. */
  async function sendPhotos(productId: number) {
    let failed = 0;
    for (const [index, { file }] of photos.entries()) {
      setSentPhotos(index + 1);
      const body = new FormData();
      body.append("file", file);
      try {
        await api.post(`/admin/products/${productId}/images`, body, {
          timeout: 120_000,
        });
      } catch {
        failed += 1;
      }
    }
    setSentPhotos(undefined);
    return failed;
  }

  async function save(values: ProductInput) {
    try {
      const { data } = await api.post<{ id: number }>(
        "/admin/products",
        values,
      );
      const failedPhotos = await sendPhotos(data.id);
      setCreated({
        id: data.id,
        slug: values.slug,
        name: values.name,
        isActive: values.isActive,
        failedPhotos,
      });
      router.refresh();
    } catch (error) {
      setFormError(error, ["slug", "categoryId"], setError);
      if (form.getFieldState("slug").error) {
        setStep(0);
      }
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void (step === LAST_STEP ? form.handleSubmit(save)() : goNext());
  }

  function startAgain() {
    reset(EMPTY_PRODUCT);
    clearPhotos();
    setCreated(undefined);
    setStep(0);
  }

  if (created) {
    return (
      <ProductCreated
        product={created}
        photoUrl={photos[0]?.url}
        onAgain={startAgain}
        onClose={close}
      />
    );
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={submit}
      className="flex min-h-0 flex-1 flex-col"
    >
      <ol className="grid grid-cols-3 gap-2 px-5 pt-4 text-sm sm:px-7">
        {STEPS.map(({ label }, index) => (
          <li
            key={label}
            aria-current={index === step ? "step" : undefined}
            className={cn(
              "flex items-center gap-2 border-t-4 pt-2 transition-colors",
              index <= step ? "border-primary" : "border-border",
              index === step ? "font-medium" : "text-muted-foreground",
            )}
          >
            {index < step ? (
              <Check
                aria-hidden
                className="size-4 shrink-0 text-primary"
                strokeWidth={2.5}
              />
            ) : (
              <span className="tabular-nums">{index + 1}</span>
            )}
            {t(label)}
          </li>
        ))}
      </ol>
      <div className="grid min-h-0 flex-1 lg:grid-cols-[1fr_17rem]">
        <div className="min-h-0 overflow-y-auto px-5 py-5 sm:px-7">
          <h3
            ref={stepHeading}
            tabIndex={-1}
            className="mb-4 text-lg outline-none"
          >
            {t(`${STEPS[step].label}Title`)}
          </h3>
          <div hidden={step !== 0} className="grid gap-6">
            <PhotoPicker
              photos={photos}
              errorCode={photoError}
              onAdd={addPhotos}
              onRemove={removePhoto}
            />
            <NameFields
              form={form}
              slugHint={t("slugAuto")}
              onNameChange={followName}
            />
            <CategoryTiles
              categories={categories}
              errorCode={errors.categoryId?.message}
              field={register("categoryId")}
            />
          </div>
          <div hidden={step !== 1}>
            <VariantFields form={form} />
          </div>
          <div hidden={step !== 2} className="grid gap-6">
            <DescriptionFields form={form} />
            <DetailFields form={form} />
          </div>
        </div>
        <ProductPreview form={form} photoUrl={photos[0]?.url} />
      </div>
      <div className="grid gap-3 border-t border-border px-5 py-3 sm:px-7">
        <FormError code={errors.root?.message} />
        {sentPhotos !== undefined && (
          <p role="status" className="text-sm text-muted-foreground">
            {t("sendingPhoto", { number: sentPhotos, count: photos.length })}
          </p>
        )}
        <div className="flex justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            className={step === 0 ? "invisible" : undefined}
            onClick={() => setStep(step - 1)}
          >
            <ArrowLeft aria-hidden className="size-4" strokeWidth={2} />
            {t("back")}
          </Button>
          {step === LAST_STEP ? (
            <Button
              type="submit"
              variant="main"
              disabled={isSubmitting}
              onClick={ignoreDoubleClick}
            >
              {t("addProduct")}
            </Button>
          ) : (
            <Button type="submit" onClick={ignoreDoubleClick}>
              {t("next")}
              <ArrowRight aria-hidden className="size-4" strokeWidth={2} />
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
