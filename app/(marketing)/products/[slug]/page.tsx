import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import { ProductDetailClient } from "@/features/products/ProductDetailClient";
import { buildBreadcrumbJsonLd, buildProductJsonLd } from "@/lib/seo/json-ld";
import {
  getProductBySlug,
  getProducts,
  getRelatedProducts,
  getSiteSettings,
} from "@/services/data-service";

export async function generateStaticParams() {
  const products = await getProducts();
  if (products.length === 0) {
    // Next.js 16 Cache Components requires at least one param during build
    // (e.g., when Supabase is connected before initial catalog rows are seeded).
    return [{ slug: "decorative-floral-woven-rcc-compound-wall" }];
  }
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Product Not Found" };
  }
  const description =
    product.seo_description ||
    product.short_description ||
    `${product.name} from Trilochan RCC in Boisar East, Palghar.`;
  return {
    title: product.seo_title || product.name,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      type: "website",
      title: product.seo_title || product.name,
      description,
      url: `${siteConfig.siteUrl}/products/${product.slug}`,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([
    getProductBySlug(slug),
    getSiteSettings(),
  ]);

  if (!product) notFound();

  const related = await getRelatedProducts(product, 3);
  const productUrl = `${siteConfig.siteUrl}/products/${product.slug}`;
  const jsonLd = buildProductJsonLd(product, settings);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: product.name, path: `/products/${product.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}
      <ProductDetailClient
        product={product}
        relatedProducts={related}
        settings={settings}
        productUrl={productUrl}
      />
    </>
  );
}
