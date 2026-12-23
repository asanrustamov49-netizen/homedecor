import { Skeleton } from "@/components/ui/skeleton";
import type { ProductCard as ProductCardData } from "../products";
import { ProductCard } from "./product-card";

type ProductGridProps = { products: ProductCardData[]; preloadCount?: number };

const gridClass = "grid grid-cols-2 gap-x-4 gap-y-10 lg:gap-x-6";

export function ProductGrid({ products, preloadCount = 0 }: ProductGridProps) {
  return (
    <ul className={`${gridClass} md:grid-cols-3 xl:grid-cols-4`}>
      {products.map((product, index) => (
        <li key={product.id}>
          <ProductCard product={product} preload={index < preloadCount} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count }: { count: number }) {
  return (
    <div className={`${gridClass} md:grid-cols-3 xl:grid-cols-4`}>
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
