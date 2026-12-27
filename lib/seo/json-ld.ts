import { siteConfig } from "@/config/site";
import type { Product, SiteSettings } from "@/types/database";

/**
 * Generates Schema.org LocalBusiness JSON-LD strictly from verified data.
 * Never outputs fake star ratings, fake review counts, or invented geo coordinates.
 */
export function buildLocalBusinessJsonLd(settings: SiteSettings) {
  const sameAs = Object.values(settings.social_links ?? {}).filter(
    (v): v is string => typeof v === "string" && v.startsWith("https://")
  );

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: settings.business_name,
    alternateName: settings.business_name_mr,
    description: settings.business_intro,
    telephone: settings.phone_e164,
    url: siteConfig.siteUrl,
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.hero_image_url
      ? {
          image: settings.hero_image_url.startsWith("http")
            ? settings.hero_image_url
            : `${siteConfig.siteUrl}${settings.hero_image_url}`,
        }
      : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: "Chilhar Road, Boisar East",
      addressLocality: "Palghar",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    areaServed: ["Boisar", "Palghar", "Maharashtra"],
    ...(settings.working_hours ? { openingHours: settings.working_hours } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    hasMap: settings.google_maps_url,
  };
}

/**
 * Generates Product JSON-LD ONLY when a product is non-placeholder and has verified details.
 */
export function buildProductJsonLd(product: Product, settings: SiteSettings) {
  if (product.is_placeholder) return null;

  const availabilityMap: Record<Product["availability"], string> = {
    in_stock: "https://schema.org/InStock",
    made_to_order: "https://schema.org/PreOrder",
    out_of_stock: "https://schema.org/OutOfStock",
  };

  const images = product.images.map((img) =>
    img.url.startsWith("http") ? img.url : `${siteConfig.siteUrl}${img.url}`
  );

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description || product.description || product.name,
    ...(images.length > 0 ? { image: images } : {}),
    ...(product.material ? { material: product.material } : {}),
    brand: {
      "@type": "Brand",
      name: settings.business_name,
    },
    ...(product.price !== null
      ? {
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: product.price,
            availability: availabilityMap[product.availability],
            url: `${siteConfig.siteUrl}/products/${product.slug}`,
          },
        }
      : {}),
  };
}

/**
 * Generates Schema.org BreadcrumbList JSON-LD for clear search result paths.
 */
export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path.startsWith("http")
        ? item.path
        : `${siteConfig.siteUrl}${item.path}`,
    })),
  };
}
