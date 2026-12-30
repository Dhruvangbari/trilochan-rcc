"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight,
  Box,
  CalendarCheck,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  LayoutTemplate,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Play,
  QrCode,
  Ruler,
  User,
} from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { buttonClasses } from "@/components/ui/Button";
import { CampaignBanner } from "@/components/ui/CampaignBanner";
import { ContactQuickTools } from "@/components/ui/ContactQuickTools";
import { AnalyticsPing, trackShowroomEvent } from "@/components/ui/AnalyticsPing";
import { AnimatedCounter, SectionReveal } from "@/components/ui/MotionPrimitives";
import { ProductCard } from "@/features/products/ProductCard";
import { ProductStories } from "@/features/stories/ProductStories";
import { GoogleReviewsSection } from "@/features/reviews/GoogleReviewsSection";
import { EnquiryForm } from "@/features/enquiries/EnquiryForm";
import { useLanguage } from "@/hooks/useLanguage";
import { pickLocalized } from "@/lib/utils/format";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type {
  Campaign,
  Category,
  GalleryImage,
  ManufacturingStep,
  Product,
  ProductStory,
  SiteSettings,
} from "@/types/database";

/**
 * 14-section Digital Showroom Homepage (exact requested order):
 *  1. Responsive navigation (MarketingLayout)
 *  2. Cinematic hero section
 *  3. Product stories
 *  4. Product categories
 *  5. Featured products
 *  6. Interactive 3D showroom preview
 *  7. 360° virtual shop tour preview
 *  8. Garden design studio preview
 *  9. Manufacturing showcase
 * 10. New arrivals & verified in-store offers
 * 11. Genuine Google customer reviews
 * 12. Plan Your Visit section
 * 13. Shop location & contact information
 * 14. Footer (MarketingLayout)
 */
export function HomeExperience({
  settings,
  categories,
  featuredProducts,
  newArrivals,
  galleryPreview,
  activeCampaign = null,
  stories = [],
  manufacturingSteps = [],
  tourLocationsCount = 0,
  shopStatus = null,
  totalProductsCount = 0,
}: {
  settings: SiteSettings;
  categories: Category[];
  featuredProducts: Product[];
  newArrivals: Product[];
  galleryPreview: GalleryImage[];
  activeCampaign?: Campaign | null;
  stories?: ProductStory[];
  manufacturingSteps?: ManufacturingStep[];
  tourLocationsCount?: number;
  shopStatus?: { isOpen: boolean; label: string } | null;
  totalProductsCount?: number;
}) {
  const { t, locale } = useLanguage();
  const address = pickLocalized(
    locale,
    settings.address,
    settings.address_mr,
    settings.address_hi
  );
  const waHref = buildWhatsAppUrl(
    buildGeneralEnquiryMessage(),
    settings.whatsapp_number
  );

  // High-level honest stages shown ONLY until owner publishes verified custom steps
  const defaultStages = [
    {
      step_number: 1,
      title: "Product Moulds",
      body: "Moulds give each cement pot, bench, jali, or wall element its consistent shape.",
      media_url: null as string | null,
    },
    {
      step_number: 2,
      title: "Casting & Finishing",
      body: "Products are cast and finished at our Boisar East yard before stacking.",
      media_url: null as string | null,
    },
    {
      step_number: 3,
      title: "Painting & Display",
      body: "Selected planters and benches receive color coats and are displayed for inspection.",
      media_url: null as string | null,
    },
    {
      step_number: 4,
      title: "In-Person Quality Check",
      body: "Visit our yard to inspect exact finish, thickness, and available designs directly.",
      media_url: null as string | null,
    },
  ];

  const stages =
    manufacturingSteps.length > 0
      ? manufacturingSteps.map((s) => ({
          step_number: s.step_number,
          title: pickLocalized(locale, s.title, s.title_mr, s.title_hi),
          body: pickLocalized(locale, s.body, s.body_mr, s.body_hi),
          media_url: s.media_url,
        }))
      : defaultStages;

  return (
    <div>
      <AnalyticsPing eventType="page_view" path="/" />
      <CampaignBanner campaign={activeCampaign} />

      {/* 2. Cinematic Hero Section */}
      <section className="border-b border-border bg-surface py-10 sm:py-14 lg:py-16">
        <div className="container-site grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <p className="inline-flex items-center gap-2 rounded-sm bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-accessible">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {t.hero.eyebrow}
            </p>

            <h1 className="text-hero-fluid mt-4 font-display font-bold tracking-tight text-ink">
              {locale === "en"
                ? "See the Quality. Experience It in Person."
                : pickLocalized(
                    locale,
                    "See the Quality. Experience It in Person.",
                    settings.hero_headline_mr,
                    settings.hero_headline_hi
                  )}
            </h1>

            <p className="mt-3 font-devanagari text-base font-medium text-accent-accessible sm:text-lg">
              “{settings.hero_tagline_mr}”
            </p>

            <p className="text-lead-fluid mt-4 max-w-prose text-ink-secondary">
              {locale === "en"
                ? "Explore our range of cement and RCC products, discover unique designs and visit Trilochan RCC in Boisar."
                : pickLocalized(
                    locale,
                    "Explore our range of cement and RCC products, discover unique designs and visit Trilochan RCC in Boisar.",
                    settings.business_intro_mr,
                    settings.business_intro_hi
                  )}
            </p>

            {/* 4 Primary Actions (full-width stacked on phones to prevent horizontal overflow) */}
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <Link
                href="/products"
                className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                  className: "min-h-12 w-full justify-center px-5 font-sans text-sm tracking-normal normal-case sm:w-auto sm:px-6",
                })}
              >
                Explore Products
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                href="/showroom"
                className={buttonClasses({
                  variant: "dark",
                  size: "lg",
                  className: "min-h-12 w-full justify-center px-5 font-sans text-sm tracking-normal normal-case sm:w-auto sm:px-6",
                })}
              >
                <Box className="h-4 w-4 shrink-0" aria-hidden="true" />
                Enter Virtual Showroom
              </Link>

              <Link
                href="/visit"
                className={buttonClasses({
                  variant: "outline",
                  size: "lg",
                  className: "min-h-12 w-full justify-center px-5 font-sans text-sm tracking-normal normal-case sm:w-auto sm:px-6",
                })}
              >
                <CalendarCheck className="h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
                Visit Our Shop
              </Link>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackShowroomEvent("whatsapp_click", "/", "hero")}
                className={buttonClasses({
                  variant: "outline",
                  size: "lg",
                  className: "min-h-12 w-full justify-center border-emerald-700/40 px-5 font-sans text-sm tracking-normal text-emerald-800 normal-case hover:bg-emerald-50 sm:w-auto sm:px-6",
                })}
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                Contact Owner
              </a>
            </div>

            {shopStatus ? (
              <p
                className={`mt-4 inline-flex items-center gap-2 rounded-sm px-3 py-1 text-xs font-semibold ${
                  shopStatus.isOpen
                    ? "bg-emerald-100 text-emerald-900"
                    : "bg-surface-muted text-ink-secondary"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full ${
                    shopStatus.isOpen ? "bg-emerald-600" : "bg-ink-muted"
                  }`}
                />
                {shopStatus.label}
              </p>
            ) : null}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-12 gap-3 lg:col-span-6"
          >
            <div className="relative col-span-12 aspect-[4/3] overflow-hidden rounded-sm border border-border bg-surface-muted">
              <SafeImage
                src={
                  settings.hero_image_url ||
                  "/images/products/trilochan-rcc-casting-yard-planters-display.webp"
                }
                alt="Trilochan RCC casting yard showing cement planters, pots, and pedestal urns"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover"
              />
            </div>
            <div className="relative col-span-6 aspect-[4/3] overflow-hidden rounded-sm border border-border bg-surface-muted">
              <SafeImage
                src="/images/products/rcc-garden-benches-slatted-red-pair.webp"
                alt="Red precast RCC garden benches"
                fill
                priority
                sizes="(max-width: 1024px) 50vw, 24vw"
                className="object-cover"
              />
            </div>
            <div className="relative col-span-6 aspect-[4/3] overflow-hidden rounded-sm border border-border bg-surface-muted">
              <SafeImage
                src="/images/products/cement-jali-panels-geometric-x-pattern.webp"
                alt="Precast geometric cement jali panels"
                fill
                priority
                sizes="(max-width: 1024px) 50vw, 24vw"
                className="object-cover"
              />
            </div>
          </motion.div>
        </div>

        {/* Verified Live Catalogue Summary Strip */}
        <div className="container-site mt-8 border-t border-border pt-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <p className="font-display text-2xl font-bold text-ink sm:text-3xl">
                <AnimatedCounter value={totalProductsCount || featuredProducts.length} />
              </p>
              <p className="text-xs text-ink-muted">Catalogue Products</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-ink sm:text-3xl">
                <AnimatedCounter value={categories.length} />
              </p>
              <p className="text-xs text-ink-muted">Product Categories</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-ink sm:text-3xl">
                <AnimatedCounter value={galleryPreview.length} />
              </p>
              <p className="text-xs text-ink-muted">Real Yard Photos</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-ink sm:text-3xl">
                <AnimatedCounter value={3} />
              </p>
              <p className="text-xs text-ink-muted">Languages (EN · मराठी · हिन्दी)</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Product Stories */}
      <ProductStories
        stories={stories}
        whatsappNumber={settings.whatsapp_number}
        mapsUrl={settings.google_maps_url}
      />

      {/* 4. Product Categories */}
      <section className="border-b border-border bg-canvas py-12 sm:py-16">
        <SectionReveal className="container-site">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
                {t.home.categoriesLabel}
              </p>
              <h2 className="text-display-fluid mt-1 font-display font-bold text-ink">
                {t.home.categoriesHeading}
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent-accessible hover:underline"
            >
              {t.home.categoriesCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.slug)}`}
                className="card-lift group flex flex-col overflow-hidden rounded-sm border border-border bg-surface hover:border-accent-accessible"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
                  <SafeImage
                    src={
                      cat.image_url ||
                      "/images/products/trilochan-rcc-casting-yard-planters-display.webp"
                    }
                    alt={cat.image_alt || cat.name}
                    fill
                    loading="lazy"
                    sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 25vw"
                    className="object-cover transition-transform duration-300 md:group-hover:scale-105"
                  />
                </div>
                <div className="p-3 sm:p-4">
                  <h3 className="text-sm font-semibold text-ink group-hover:text-accent-accessible sm:text-base">
                    {pickLocalized(locale, cat.name, cat.name_mr, cat.name_hi)}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </SectionReveal>
      </section>

      {/* 5. Featured Products */}
      <section className="border-b border-border bg-surface py-12 sm:py-16">
        <div className="container-site">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
                {t.home.featuredLabel}
              </p>
              <h2 className="text-display-fluid mt-1 font-display font-bold text-ink">
                {t.home.featuredHeading}
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">{t.home.featuredNote}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/compare"
                className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-ink hover:text-accent-accessible"
              >
                <Ruler className="h-4 w-4 text-accent-accessible" aria-hidden="true" />
                Compare Sizes
              </Link>
              <Link
                href="/products"
                className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent-accessible hover:underline"
              >
                {t.home.categoriesCta}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {featuredProducts.slice(0, 4).map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                whatsappNumber={settings.whatsapp_number}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Interactive 3D Showroom Preview */}
      <section className="border-b border-border bg-canvas py-12 sm:py-16">
        <div className="container-site grid items-center gap-8 rounded-sm border border-border-strong bg-surface p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-accent-accessible uppercase">
              <Box className="h-4 w-4" aria-hidden="true" />
              Interactive 3D Showroom
            </p>
            <h2 className="text-display-fluid mt-2 font-display font-bold text-ink">
              Rotate Products in 360° &amp; Switch Finishes
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-secondary sm:text-base">
              Preview cement pots, pedestal planters, benches, compound walls,
              chamber covers, and jali panels in 3D alongside real photographs.
              AR placement unlocks whenever an authorized scale-verified model
              is uploaded by the owner.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/showroom"
                className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                  className: "min-h-12 font-sans text-sm tracking-normal normal-case",
                })}
              >
                <Box className="h-4 w-4" aria-hidden="true" />
                Enter 3D Showroom
              </Link>
              <Link
                href="/videos"
                className={buttonClasses({
                  variant: "outline",
                  size: "lg",
                  className: "min-h-12 font-sans text-sm tracking-normal normal-case",
                })}
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Watch Product Videos
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-border bg-surface-muted">
              <SafeImage
                src="/images/products/cement-pots-spiral-and-fluted-red-set.webp"
                alt="Spiral and fluted cement pots"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 45vw, 20vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-border bg-surface-muted">
              <SafeImage
                src="/images/products/decorative-pedestal-urn-planter-red-yellow-closeup.webp"
                alt="Decorative pedestal urn planter"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 45vw, 20vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-border bg-surface-muted">
              <SafeImage
                src="/images/products/rcc-garden-benches-slatted-red-pair.webp"
                alt="RCC garden benches"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 45vw, 20vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-border bg-surface-muted">
              <SafeImage
                src="/images/products/cement-jali-panels-geometric-x-pattern.webp"
                alt="Cement jali panels"
                fill
                loading="lazy"
                sizes="(max-width: 1024px) 45vw, 20vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 7 & 8. 360° Virtual Shop Tour & Garden Design Studio Previews */}
      <section className="border-b border-border bg-surface py-12 sm:py-16">
        <div className="container-site grid gap-6 lg:grid-cols-2">
          {/* 7. 360° Virtual Shop Tour Preview */}
          <div className="flex flex-col justify-between rounded-sm border border-border bg-canvas p-6 sm:p-8">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-accent-accessible uppercase">
                <Compass className="h-4 w-4" aria-hidden="true" />
                360° Virtual Shop Tour
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-ink">
                Look Inside Our Boisar East Yard
              </h2>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">
                {tourLocationsCount > 0
                  ? `Explore ${tourLocationsCount} real panoramic view${tourLocationsCount === 1 ? "" : "s"} captured at our shop with drag, zoom, and hotspot markers.`
                  : "Browse authentic photos from our casting yard in Boisar East. Full 360° panoramic scenes will appear here as they are captured."}
              </p>
              {galleryPreview.length >= 2 ? (
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {galleryPreview.slice(0, 2).map((img) => (
                    <div
                      key={img.id}
                      className="relative aspect-[16/10] overflow-hidden rounded-sm border border-border bg-surface-muted"
                    >
                      <SafeImage
                        src={img.url}
                        alt={img.alt_text || img.title}
                        fill
                        loading="lazy"
                        sizes="(max-width: 1024px) 45vw, 22vw"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/virtual-tour"
                className={buttonClasses({
                  variant: "dark",
                  size: "md",
                  className: "min-h-11 font-sans text-sm tracking-normal normal-case",
                })}
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                Open Virtual Tour
              </Link>
              <Link
                href="/gallery"
                className={buttonClasses({
                  variant: "outline",
                  size: "md",
                  className: "min-h-11 font-sans text-sm tracking-normal normal-case",
                })}
              >
                View Yard Gallery
              </Link>
            </div>
          </div>

          {/* 8. Garden Design Studio Preview */}
          <div className="flex flex-col justify-between rounded-sm border border-border bg-canvas p-6 sm:p-8">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-accent-accessible uppercase">
                <LayoutTemplate className="h-4 w-4" aria-hidden="true" />
                Garden Design Studio
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-ink">
                Arrange Planters &amp; Benches in Your Space
              </h2>
              <p className="mt-2 text-sm leading-6 text-ink-secondary">
                Try real Trilochan RCC product cutouts over an illustrative
                garden backdrop or your own local photo (never uploaded to our
                server), then download or share your shortlist on WhatsApp.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/garden-studio"
                className={buttonClasses({
                  variant: "primary",
                  size: "md",
                  className: "min-h-11 font-sans text-sm tracking-normal normal-case",
                })}
              >
                <LayoutTemplate className="h-4 w-4" aria-hidden="true" />
                Launch Garden Studio
              </Link>
              <Link
                href="/estimator"
                className={buttonClasses({
                  variant: "outline",
                  size: "md",
                  className: "min-h-11 font-sans text-sm tracking-normal normal-case",
                })}
              >
                Wall Length Estimator
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Manufacturing Showcase */}
      <section className="border-b border-charcoal-800 bg-surface-inverse py-12 text-ink-inverse sm:py-16">
        <div className="container-site">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#F07C58] uppercase">
                Manufacturing Showcase
              </p>
              <h2 className="text-display-fluid mt-1 font-display font-bold text-concrete-50">
                How Trilochan RCC Products Take Shape
              </h2>
              <p className="mt-2 text-sm leading-6 text-ink-inverse-muted">
                We share factual steps managed directly by our team — without
                unverified machinery specs, curing durations, or claims.
              </p>
            </div>
            <Link
              href="/about"
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#F07C58] hover:underline"
            >
              About Trilochan RCC
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stages.map((stage) => (
              <div
                key={stage.step_number}
                className="overflow-hidden rounded-sm border border-charcoal-700 bg-charcoal-900"
              >
                {stage.media_url ? (
                  <div className="relative aspect-[16/10] bg-charcoal-800">
                    <SafeImage
                      src={stage.media_url}
                      alt={stage.title}
                      fill
                      loading="lazy"
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                  </div>
                ) : null}
                <div className="p-5">
                  <span className="font-mono text-xs font-bold tracking-wider text-[#F07C58]">
                    STEP {String(stage.step_number).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 font-display text-base font-bold text-concrete-50">
                    {stage.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-ink-inverse-muted">
                    {stage.body}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-charcoal-800 pt-5 text-xs text-ink-inverse-muted">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
              Real yard photography
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
              Inspect quality in person
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
              Direct contact with {settings.contact_person}
            </span>
          </div>
        </div>
      </section>

      {/* 10. New Arrivals & Verified In-Store Offers */}
      <section className="border-b border-border bg-canvas py-12 sm:py-16">
        <div className="container-site">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
                New Arrivals &amp; In-Store Updates
              </p>
              <h2 className="text-display-fluid mt-1 font-display font-bold text-ink">
                Latest Catalogue Additions
              </h2>
            </div>
            <Link
              href="/products"
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent-accessible hover:underline"
            >
              Browse Full Range
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {activeCampaign?.offer_details ? (
            <div className="mt-6 rounded-sm border border-accent/40 bg-accent-soft p-4 text-sm text-ink">
              <strong className="text-accent-accessible">Current Verified In-Store Offer:</strong>{" "}
              {activeCampaign.offer_details} (Valid {activeCampaign.start_date} to {activeCampaign.end_date})
            </div>
          ) : null}

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                whatsappNumber={settings.whatsapp_number}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 11. Genuine Google Customer Reviews */}
      <GoogleReviewsSection settings={settings} />

      {/* 12. Plan Your Visit Section */}
      <section className="border-b border-border bg-canvas py-12 sm:py-16">
        <div className="container-site grid items-center gap-8 rounded-sm border border-border-strong bg-surface p-6 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-accent-accessible uppercase">
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              Visit Our Boisar East Shop
            </p>
            <h2 className="text-display-fluid mt-2 font-display font-bold text-ink">
              Plan Your Visit to Boisar East
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-6 text-ink-secondary sm:text-base">
              Inspect product strength, paint finish, and actual sizes in person.
              Send an optional visit note to let {settings.contact_person} know
              which products you want to see (subject to owner confirmation).
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/visit"
                className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                  className: "min-h-12 font-sans text-sm tracking-normal normal-case",
                })}
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                Plan Your Visit
              </Link>
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackShowroomEvent("directions_click", "/", "plan-visit")}
                className={buttonClasses({
                  variant: "dark",
                  size: "lg",
                  className: "min-h-12 font-sans text-sm tracking-normal normal-case",
                })}
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                Get Directions
              </a>
            </div>
          </div>
          <div className="flex flex-col items-center gap-2 lg:col-span-4">
            <div className="rounded-sm border border-border bg-white p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/api/qr?path=/visit"
                alt="QR code to open the Trilochan RCC Visit Page"
                width={148}
                height={148}
                loading="lazy"
                className="h-36 w-36"
              />
            </div>
            <p className="inline-flex items-center gap-1 text-xs text-ink-muted">
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              Scan to save shop visit details
            </p>
          </div>
        </div>
      </section>

      {/* 13. Shop Location & Contact Information */}
      <section className="bg-surface py-12 sm:py-16">
        <div className="container-site grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
                {t.home.locationLabel}
              </p>
              <h2 className="text-display-fluid mt-1 font-display font-bold text-ink">
                {t.home.locationHeading}
              </h2>
            </div>

            <ul className="divide-y divide-border rounded-sm border border-border bg-canvas text-sm">
              <li className="flex items-start gap-3 p-4">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
                <div>
                  <p className="text-xs text-ink-muted">{t.home.contactPersonLabel}</p>
                  <p className="font-semibold text-ink">{settings.contact_person}</p>
                </div>
              </li>
              <li className="flex items-start gap-3 p-4">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
                <div>
                  <p className="text-xs text-ink-muted">{t.home.phoneLabel}</p>
                  <p>
                    <a
                      href={`tel:${settings.phone_e164}`}
                      onClick={() => trackShowroomEvent("call_click", "/", "contact-section")}
                      className="font-semibold text-ink hover:text-accent-accessible"
                    >
                      {settings.phone_display}
                    </a>
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 p-4">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
                <div>
                  <p className="text-xs text-ink-muted">{t.home.addressLabel}</p>
                  <p className="font-medium text-ink">{address}</p>
                </div>
              </li>
              <li className="flex items-start gap-3 p-4">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
                <div>
                  <p className="text-xs text-ink-muted">{t.home.hoursLabel}</p>
                  <p className="text-ink-secondary">
                    {settings.working_hours || t.home.hoursFallback}
                  </p>
                </div>
              </li>
            </ul>

            <ContactQuickTools
              phoneDisplay={settings.phone_display}
              phoneE164={settings.phone_e164}
            />

            <a
              href={settings.google_maps_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackShowroomEvent("directions_click", "/", "contact-section")}
              className={buttonClasses({
                variant: "dark",
                size: "md",
                className: "min-h-11 font-sans text-sm tracking-normal normal-case",
              })}
            >
              <Navigation className="h-4 w-4" aria-hidden="true" />
              {t.home.directionsCta} (Google Maps)
            </a>
          </div>

          <div className="rounded-sm border border-border bg-canvas p-5 sm:p-7 lg:col-span-7">
            <h3 className="font-display text-xl font-bold text-ink">
              {t.home.enquiryHeading}
            </h3>
            <p className="mt-1 text-sm text-ink-muted">{t.home.enquiryBody}</p>
            <div className="mt-5">
              <EnquiryForm
                whatsappNumber={settings.whatsapp_number}
                sourcePage="home"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
