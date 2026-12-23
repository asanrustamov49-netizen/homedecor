"use client";

import { cn } from "cn";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { Photo } from "@/components/shared/photo";
import type { ProductImage } from "../product";

type GalleryProps = { images: ProductImage[]; name: string };

const ARROW =
  "absolute top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white text-foreground shadow-md transition-[background-color,opacity] hover:bg-accent disabled:pointer-events-none disabled:opacity-0";

/** The photos lie in one row: a finger, the arrows and the previews move it. */
export function Gallery({ images, name }: GalleryProps) {
  const t = useTranslations("Product");
  const row = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);

  function show(index: number) {
    row.current?.scrollTo({ left: row.current.clientWidth * index });
  }

  return (
    <div className="grid min-w-0 content-start gap-3">
      <div className="relative -mx-5 overflow-hidden bg-muted sm:mx-0 sm:rounded-lg">
        <ul
          ref={row}
          tabIndex={images.length > 1 ? 0 : undefined}
          aria-label={name}
          onScroll={({ currentTarget }) =>
            setCurrent(
              Math.round(currentTarget.scrollLeft / currentTarget.clientWidth),
            )
          }
          className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto -outline-offset-2 motion-safe:scroll-smooth"
        >
          {images.length === 0 && (
            <li className="relative aspect-4/3 w-full shrink-0">
              <Photo src={null} alt={name} sizes="100vw" />
            </li>
          )}
          {images.map((image, index) => (
            <li
              key={image.id}
              className="relative aspect-4/3 w-full shrink-0 snap-start"
            >
              <Photo
                src={image.url}
                alt={
                  index === 0
                    ? name
                    : `${name}, ${t("photoPosition", { number: index + 1, total: images.length })}`
                }
                sizes="(min-width: 1024px) 60vw, 100vw"
                preload={index === 0}
              />
            </li>
          ))}
        </ul>
        {images.length > 1 && (
          <>
            <button
              type="button"
              aria-label={t("previousPhoto")}
              data-hint={t("previousPhoto")}
              disabled={current === 0}
              onClick={() => show(current - 1)}
              className={cn(ARROW, "left-3")}
            >
              <ChevronLeft aria-hidden className="size-5" />
            </button>
            <button
              type="button"
              aria-label={t("nextPhoto")}
              data-hint={t("nextPhoto")}
              disabled={current === images.length - 1}
              onClick={() => show(current + 1)}
              className={cn(ARROW, "right-3")}
            >
              <ChevronRight aria-hidden className="size-5" />
            </button>
            <p className="absolute right-3 bottom-3 rounded-full bg-footer px-3 py-1 text-xs text-white tabular-nums sm:hidden">
              {t("photoPosition", {
                number: current + 1,
                total: images.length,
              })}
            </p>
          </>
        )}
      </div>
      {images.length > 1 && (
        <ul className="hidden gap-3 overflow-x-auto p-1 sm:flex">
          {images.map((image, index) => (
            <li key={image.id}>
              <button
                type="button"
                aria-label={t("showPhoto", { number: index + 1 })}
                data-hint={t("showPhoto", { number: index + 1 })}
                aria-pressed={index === current}
                onClick={() => show(index)}
                className={cn(
                  "relative block h-18 w-24 overflow-hidden rounded-md border-2 transition-colors",
                  index === current
                    ? "border-primary"
                    : "border-transparent hover:border-input",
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
