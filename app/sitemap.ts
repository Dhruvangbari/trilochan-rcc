import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getProducts } from "@/services/data-service";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/showroom",
    "/virtual-tour",
    "/garden-studio",
    "/videos",
    "/compare",
    "/visit",
    "/products",
    "/projects",
    "/estimator",
    "/bulk-order",
    "/catalogue",
    "/about",
    "/gallery",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/quotation-terms",
  ].map((route) => ({
    url: `${siteConfig.siteUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "/products" ? ("weekly" as const) : ("monthly" as const),
    priority: route === "" ? 1 : route === "/products" ? 0.9 : 0.7,
  }));

  const products = await getProducts();
  const productRoutes = products.map((product) => ({
    url: `${siteConfig.siteUrl}/products/${product.slug}`,
    lastModified: new Date(product.updated_at),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes];
}
