import { Skeleton } from "@/components/ui/skeleton";

/** Repeats the shape of a sign-in form while it loads. */
export function FormSkeleton({ fields }: { fields: number }) {
  return (
    <div className="grid gap-5">
      {Array.from({ length: fields }, (_, index) => (
        <div key={index} className="grid gap-1.5">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-11" />
        </div>
      ))}
      <Skeleton className="h-11 rounded-full" />
    </div>
  );
}
