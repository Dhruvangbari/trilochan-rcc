import { HomeExperience } from "@/components/sections/HomeExperience";
import { buildLocalBusinessJsonLd } from "@/lib/seo/json-ld";
import {
  getCategories,
  getEstimatorSettings,
  getGalleryImages,
  getProducts,
  getProjects,
  getSiteSettings,
} from "@/services/data-service";

export default async function HomePage() {
  const [
    settings,
    estimatorSettings,
    categories,
    featuredProducts,
    allProducts,
    galleryPreview,
    projects,
  ] = await Promise.all([
    getSiteSettings(),
    getEstimatorSettings(),
    getCategories(),
    getProducts({ featuredOnly: true }),
    getProducts(),
    getGalleryImages(),
    getProjects(),
  ]);

  const wallProducts = allProducts
    .filter((p) => p.category?.slug?.includes("compound-wall"))
    .map((p) => p.name);

  const jsonLd = buildLocalBusinessJsonLd(settings);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeExperience
        settings={settings}
        estimatorSettings={estimatorSettings}
        categories={categories}
        featuredProducts={featuredProducts}
        galleryPreview={galleryPreview}
        projects={projects}
        wallProductOptions={wallProducts}
        totalProductsCount={allProducts.length}
      />
    </>
  );
}
