import type { Metadata } from "next";
import { Suspense } from "react";
import { PrintableCatalogueClient } from "@/features/catalogue/PrintableCatalogueClient";
import { Skeleton } from "@/components/ui/Skeleton";
import { getCategories, getProducts, getSiteSettings } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Downloadable Product Catalogue",
  description:
    "View, print, or save as PDF the Trilochan RCC product catalogue featuring real cement and precast concrete product photos.",
  alternates: { canonical: "/catalogue" },
};

async function CatalogueLoader({
  searchParams,
}: {
  searchParams: Promise<{ items?: string }>;
}) {
  const [params, settings, categories, products] = await Promise.all([
    searchParams,
    getSiteSettings(),
    getCategories(),
    getProducts(),
  ]);

  const initialSelectedSlugs = (params.items ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <PrintableCatalogueClient
      settings={settings}
      categories={categories}
      products={products}
      initialSelectedSlugs={initialSelectedSlugs}
    />
  );
}

export default function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ items?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="container-site py-12">
          <Skeleton className="h-12 w-1/2" />
          <Skeleton className="mt-6 h-96 w-full" />
        </div>
      }
    >
      <CatalogueLoader searchParams={searchParams} />
    </Suspense>
  );
}
