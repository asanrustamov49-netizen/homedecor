import { Photo } from "@/components/shared/photo";
import type { OrderSummary } from "../orders";

/** Shows what is inside an order. On a phone card there is room for one. */
export function OrderPhotos({ photos }: Pick<OrderSummary, "photos">) {
  return (
    <div className="flex">
      {(photos.length > 0 ? photos : [null]).map((url, index) => (
        <div
          key={index}
          className="relative size-14 shrink-0 overflow-hidden rounded-md border-2 border-card bg-muted not-first:-ml-5 max-md:not-first:hidden"
        >
          <Photo src={url} alt="" sizes="56px" />
        </div>
      ))}
    </div>
  );
}
