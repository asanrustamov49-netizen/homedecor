"use client";

import { cn } from "cn";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Photo } from "@/components/shared/photo";
import type { ProductImage } from "../product";

type GalleryProps = { images: ProductImage[]; name: string };

export function Gallery({ images, name }: GalleryProps) {
  const t = useTranslations("Product");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = images[selectedIndex] ?? images[0];

  return (
    <div className="grid content-start gap-3">
      <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-muted">
        <Photo
          src={selected?.url ?? null}
          alt={name}
          sizes="(min-width: 1024px) 60vw, 100vw"
          preload
        />
      </div>
      {images.length > 1 && (
        <ul className="flex gap-3 overflow-x-auto p-1">
          {images.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                aria-label={t("showPhoto", { number: index + 1 })}
                aria-pressed={index === selectedIndex}
                onClick={() => setSelectedIndex(index)}
                className={cn(
                  "relative block h-18 w-24 overflow-hidden rounded-md border-2",
                  index === selectedIndex
                    ? "border-primary"
                    : "border-transparent",
                )}
              >
                <Photo src={image.url} alt="" sizes="96px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
