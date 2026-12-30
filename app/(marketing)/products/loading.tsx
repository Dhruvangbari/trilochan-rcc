import { ProductGridSkeleton, Skeleton } from "@/components/ui/Skeleton";

export default function ProductsLoading() {
  return (
    <div className="container-site py-10 sm:py-14">
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-3 h-10 w-64" />
      <Skeleton className="mt-3 h-4 w-full max-w-xl" />
      <div className="mt-8 grid gap-7 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="hidden space-y-4 rounded-sm border border-border bg-surface p-5 lg:block">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-9 w-5/6" />
        </div>
        <ProductGridSkeleton count={6} />
      </div>
    </div>
  );
}
