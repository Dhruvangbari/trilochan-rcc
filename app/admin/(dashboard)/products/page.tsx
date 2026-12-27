import type { Metadata } from "next";
import { AdminProductsManager } from "@/features/products/AdminProductsManager";
import { getCategories, getProducts } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Manage Products",
  robots: { index: false, follow: false },
};

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    getProducts({ includeUnpublished: true, includeArchived: true }),
    getCategories({ includeInactive: true }),
  ]);

  return (
    <AdminProductsManager
      initialProducts={products}
      categories={categories}
    />
  );
}
