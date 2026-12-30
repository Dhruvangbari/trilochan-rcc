import { HomeExperience } from "@/components/sections/HomeExperience";
import { buildLocalBusinessJsonLd } from "@/lib/seo/json-ld";
import {
  getGalleryImages,
  getCategories,
  getProducts,
  getSiteSettings,
} from "@/services/data-service";
import {
  getCampaigns,
  getManufacturingSteps,
  getProductStories,
  getShopOpenStatus,
  getTourLocations,
} from "@/services/showroom-service";

export default async function HomePage() {
  const [
    settings,
    categories,
    featuredProducts,
    allProducts,
    galleryPreview,
    campaigns,
    stories,
    manufacturingSteps,
    tourLocations,
  ] = await Promise.all([
    getSiteSettings(),
    getCategories(),
    getProducts({ featuredOnly: true }),
    getProducts(),
    getGalleryImages(),
    getCampaigns(),
    getProductStories(),
    getManufacturingSteps(),
    getTourLocations(),
  ]);

  const jsonLd = buildLocalBusinessJsonLd(settings);
  const activeCampaign = campaigns[0] ?? null;
  const shopStatus = getShopOpenStatus(settings.shop_hours_json);

  // Use the most recently updated products for the New Arrivals section
  const newArrivals = [...allProducts]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 4);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomeExperience
        settings={settings}
        categories={categories}
        featuredProducts={featuredProducts}
        newArrivals={newArrivals}
        galleryPreview={galleryPreview}
        activeCampaign={activeCampaign}
        stories={stories}
        manufacturingSteps={manufacturingSteps}
        tourLocationsCount={tourLocations.length}
        shopStatus={shopStatus}
        totalProductsCount={allProducts.length}
      />
    </>
  );
}
