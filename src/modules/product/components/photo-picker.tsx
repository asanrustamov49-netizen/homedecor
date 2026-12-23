"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { FormError } from "@/components/shared/form-field";
import { MAX_IMAGE_BYTES } from "../image-limits";
import { PhotoDrop } from "./photo-drop";

type PickedPhoto = { file: File; url: string };

const release = (photos: PickedPhoto[]) =>
  photos.forEach(({ url }) => URL.revokeObjectURL(url));

/** Photos of a product that is not saved yet live in the browser. */
export function usePickedPhotos() {
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [photoError, setPhotoError] = useState<string>();
  const latest = useRef(photos);

  useEffect(() => {
    latest.current = photos;
  }, [photos]);
  useEffect(() => () => release(latest.current), []);

  return {
    photos,
    photoError,
    addPhotos(files: File[]) {
      const images = files.filter((file) => file.type.startsWith("image/"));
      const fitting = images.filter((file) => file.size <= MAX_IMAGE_BYTES);
      setPhotoError(
        images.length < files.length
          ? "image_type"
          : fitting.length < images.length
            ? "image_too_large"
            : undefined,
      );
      const added = fitting.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      }));
      setPhotos((current) => [...current, ...added]);
    },
    removePhoto(photo: PickedPhoto) {
      release([photo]);
      setPhotos((current) => current.filter((item) => item !== photo));
    },
    clearPhotos() {
      release(photos);
      setPhotos([]);
      setPhotoError(undefined);
    },
  };
}

type PhotoPickerProps = {
  photos: PickedPhoto[];
  errorCode?: string;
  onAdd: (files: File[]) => void;
  onRemove: (photo: PickedPhoto) => void;
};

export function PhotoPicker({
  photos,
  errorCode,
  onAdd,
  onRemove,
}: PhotoPickerProps) {
  const t = useTranslations("Admin");

  return (
    <div className="grid gap-3">
      <PhotoDrop onFiles={onAdd} />
      <FormError code={errorCode} />
      {photos.length > 0 && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {photos.map((photo, index) => (
            <li
              key={photo.url}
              className="relative aspect-square overflow-hidden rounded-md bg-muted"
            >
              <Image
                src={photo.url}
                alt={t("photoNumber", { number: index + 1 })}
                fill
                unoptimized
                className="object-cover"
              />
              {index === 0 && (
                <span className="absolute inset-x-0 bottom-0 bg-footer/80 py-1 text-center text-xs text-white">
                  {t("mainPhoto")}
                </span>
              )}
              <button
                type="button"
                aria-label={t("deletePhoto", { number: index + 1 })}
                data-hint={t("deletePhoto", { number: index + 1 })}
                onClick={() => onRemove(photo)}
                className="absolute top-1 right-1 grid size-8 place-items-center rounded-full bg-card transition-colors hover:bg-accent"
              >
                <X aria-hidden className="size-4" strokeWidth={2} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
