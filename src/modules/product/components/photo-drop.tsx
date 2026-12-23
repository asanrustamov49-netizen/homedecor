"use client";

import { cn } from "cn";
import { ImagePlus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

type PhotoDropProps = {
  disabled?: boolean;
  onFiles: (files: File[]) => void;
};

/** Photos are chosen by a click or dropped here with the mouse. */
export function PhotoDrop({ disabled, onFiles }: PhotoDropProps) {
  const t = useTranslations("Admin");
  const hintId = useId();
  const [isOver, setIsOver] = useState(false);

  return (
    <label
      onDragOver={(event) => {
        event.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(event) => {
        event.preventDefault();
        setIsOver(false);
        if (!disabled) {
          onFiles([...event.dataTransfer.files]);
        }
      }}
      className={cn(
        "relative grid cursor-pointer justify-items-center gap-1 rounded-md border-2 border-dashed px-5 py-6 text-center transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-disabled:cursor-default has-disabled:opacity-60",
        isOver
          ? "border-primary bg-accent"
          : "border-input bg-secondary hover:border-primary hover:bg-accent",
      )}
    >
      <ImagePlus
        aria-hidden
        className="size-8 text-primary"
        strokeWidth={1.5}
      />
      <span className="font-medium">{t("addPhotos")}</span>
      <span id={hintId} className="text-sm text-muted-foreground">
        {t("photoHint")}
      </span>
      <input
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif"
        aria-label={t("addPhotos")}
        aria-describedby={hintId}
        disabled={disabled}
        onChange={({ target }) => {
          const files = [...(target.files ?? [])];
          target.value = "";
          onFiles(files);
        }}
        className="sr-only"
      />
    </label>
  );
}
