import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <main className="mx-auto max-w-[84rem] px-5 pb-20 pt-28 sm:px-8 lg:px-12">
      <Skeleton className="h-4 w-36" />
      <Skeleton className="mt-4 h-12 w-2/3" />
      <Skeleton className="mt-6 h-5 w-1/2" />
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        <Skeleton className="aspect-[4/3] w-full" />
        <Skeleton className="aspect-[4/3] w-full" />
        <Skeleton className="aspect-[4/3] w-full" />
      </div>
    </main>
  );
}
