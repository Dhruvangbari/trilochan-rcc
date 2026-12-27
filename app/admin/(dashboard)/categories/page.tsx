import type { Metadata } from "next";
import { AdminCategoriesManager } from "@/features/categories/AdminCategoriesManager";
import { getCategories } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Manage Categories",
  robots: { index: false, follow: false },
};

export default async function AdminCategoriesPage() {
  const categories = await getCategories({ includeInactive: true });
  return <AdminCategoriesManager initialCategories={categories} />;
}
