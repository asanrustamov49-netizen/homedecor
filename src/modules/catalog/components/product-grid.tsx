import { Skeleton } from "@/components/ui/skeleton";
import type { ProductCard as ProductCardData } from "../products";
import { ProductCard } from "./product-card";

type ProductGridProps = {
  products: ProductCardData[];
  preloadCount?: number;
  /** Next to the filters there is room for three large photos. */
  besideFilters?: boolean;
};

function gridClass(besideFilters: boolean) {
  return `grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:gap-x-6 lg:gap-y-10 ${besideFilters ? "" : "lg:grid-cols-4"}`;
}

export function ProductGrid({
  products,
  preloadCount = 0,
  besideFilters = false,
}: ProductGridProps) {
  return (
    <ul className={gridClass(besideFilters)}>
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard product={product} preload={index < preloadCount} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({
  count,
  besideFilters = false,
}: {
  count: number;
  besideFilters?: boolean;
}) {
  return (
    <div className={gridClass(besideFilters)}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="grid gap-3">
          <Skeleton className="aspect-square rounded-lg" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
}
