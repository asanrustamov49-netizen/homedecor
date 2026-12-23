"use client";

import { cn } from "cn";
import Image from "next/image";
import { useState } from "react";

type PhotoProps = {
  src: string | null;
  alt: string;
  sizes: string;
  preload?: boolean;
  className?: string;
};

/** Fills its positioned parent. Without a photo shows the brand arch. */
export function Photo({ src, alt, sizes, preload, className }: PhotoProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const [loadedSrc, setLoadedSrc] = useState<string>();
  const [awaitedSrc, setAwaitedSrc] = useState<string>();
  const isAwaited = awaitedSrc === src && loadedSrc !== src;

  if (!src || failedSrc === src) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        className="absolute inset-0 grid place-items-center bg-muted"
      >
        <svg
          viewBox="0 0 64 64"
          aria-hidden
          className="size-12 text-muted-foreground/40"
        >
          <path d="M8 62V28a24 24 0 0 1 48 0v34Z" fill="currentColor" />
        </svg>
      </div>
    );
  }

  return (
    <>
      {loadedSrc !== src && (
        <span aria-hidden className="skeleton absolute! inset-0" />
      )}
      <Image
        // A photo that is already here when the page starts is never hidden.
        ref={(image) => {
          if (image && !image.complete && !preload) {
            setAwaitedSrc(src);
          }
        }}
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        preload={preload}
        fetchPriority={preload ? "high" : undefined}
        onLoad={() => setLoadedSrc(src)}
        onError={() => setFailedSrc(src)}
        className={cn(
          "photo object-cover",
          isAwaited && "opacity-0",
          className,
        )}
      />
    </>
  );
}
