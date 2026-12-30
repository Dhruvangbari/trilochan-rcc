import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCatalogClient } from "@/features/products/ProductCatalogClient";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";
import {
  getCategories,
  getProducts,
  getSiteSettings,
} from "@/services/data-service";

export const metadata: Metadata = {
  title: "Products — Cement, RCC & Precast Concrete Catalogue",
  description:
    "Explore cement products, RCC products, and precast concrete products from Trilochan RCC in Boisar East, Palghar, Maharashtra.",
  alternates: { canonical: "/products" },
};

async function ProductsLoader({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [resolvedParams, products, categories, settings] = await Promise.all([
    searchParams,
    getProducts(),
    getCategories(),
    getSiteSettings(),
  ]);

  return (
    <ProductCatalogClient
      products={products}
      categories={categories}
      whatsappNumber={settings.whatsapp_number}
      initialCategory={resolvedParams.category || "all"}
    />
  );
}

export default function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return (
    <div className="container-site pb-20 pt-10 sm:pt-14">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Products" }]} />
      <div className="mb-7 max-w-3xl">
        <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
          Trilochan RCC · Catalogue
        </p>
        <h1 className="text-display-fluid mt-1 font-display font-bold text-ink">
          Our Products
        </h1>
        <p className="mt-2 max-w-prose text-sm leading-6 text-ink-secondary sm:text-base">
          Browse cement pots, garden planters, RCC compound walls, garden
          benches, chamber covers, cement jali, and precast slabs. Search,
          compare, save favourites, or build a quotation basket.
        </p>
      </div>

      <Suspense fallback={<ProductGridSkeleton count={4} />}>
        <ProductsLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
