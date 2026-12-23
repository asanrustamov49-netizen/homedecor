import { cn } from "cn";
import { Photo } from "@/components/shared/photo";
import type { OrderSummary } from "../orders";

type OrderPhotosProps = Pick<OrderSummary, "photos"> & { isLarge?: boolean };

/** Shows what is inside an order. Small, a narrow screen has room for one. */
export function OrderPhotos({ photos, isLarge }: OrderPhotosProps) {
  return (
    <div className="flex">
      {(photos.length > 0 ? photos : [null]).map((url, index) => (
        <div
          key={index}
          className={cn(
            "relative shrink-0 overflow-hidden rounded-md border-2 border-card bg-muted",
            isLarge
              ? "size-20 not-first:-ml-8"
              : "size-14 not-first:-ml-5 max-xl:not-first:hidden",
          )}
        >
          <Photo src={url} alt="" sizes={isLarge ? "80px" : "56px"} />
        </div>
      ))}
    </div>
  );
}
