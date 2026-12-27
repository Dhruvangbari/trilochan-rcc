import { HomeExperience } from "@/components/sections/HomeExperience";
import { buildLocalBusinessJsonLd } from "@/lib/seo/json-ld";
import {
  getCategories,
  getEstimatorSettings,
  getGalleryImages,
  getProducts,
  getSiteSettings,
} from "@/services/data-service";

export default async function HomePage() {
  const [settings, estimatorSettings, categories, featuredProducts, galleryPreview] =
    await Promise.all([
      getSiteSettings(),
      getEstimatorSettings(),
      getCategories(),
      getProducts({ featuredOnly: true }),
      getGalleryImages(),
    ]);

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
      />
    </>
  );
}
