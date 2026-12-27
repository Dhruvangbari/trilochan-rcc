"use client";

import Link from "next/link";
import {
  ArrowRight,
  Clock,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
  Smile,
  Truck,
  User,
} from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { buttonClasses } from "@/components/ui/Button";
import { FaqAccordion } from "@/components/ui/FaqAccordion";
import { ContactQuickTools } from "@/components/ui/ContactQuickTools";
import { AnalyticsPing } from "@/components/ui/AnalyticsPing";
import { ProductCard } from "@/features/products/ProductCard";
import { WallEstimator } from "@/features/estimator/WallEstimator";
import { EnquiryForm } from "@/features/enquiries/EnquiryForm";
import { useLanguage } from "@/hooks/useLanguage";
import { pickLocalized } from "@/lib/utils/format";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type {
  Category,
  EstimatorSettings,
  GalleryImage,
  Product,
  SiteSettings,
} from "@/types/database";

const valueIcons = [ShieldCheck, Truck, Smile] as const;

/**
 * Simplified 11-section homepage in the exact order requested:
 *  1. Navigation bar (rendered by MarketingLayout)
 *  2. Business introduction with actual product photographs
 *  3. Product categories
 *  4. Featured products
 *  5. Why choose Trilochan RCC
 *  6. Product requirement estimator
 *  7. How to order
 *  8. Gallery
 *  9. Frequently asked questions
 * 10. Contact and location
 * 11. Footer (rendered by MarketingLayout)
 */
export function HomeExperience({
  settings,
  estimatorSettings,
  categories,
  featuredProducts,
  galleryPreview,
}: {
  settings: SiteSettings;
  estimatorSettings: EstimatorSettings;
  categories: Category[];
  featuredProducts: Product[];
  galleryPreview: GalleryImage[];
}) {
  const { t, locale } = useLanguage();
  const heroHeadline = pickLocalized(
    locale,
    settings.hero_headline,
    settings.hero_headline_mr,
    settings.hero_headline_hi
  );
  const intro = pickLocalized(
    locale,
    settings.business_intro,
    settings.business_intro_mr,
    settings.business_intro_hi
  );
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

  return (
    <div>
      <AnalyticsPing eventType="page_view" path="/" />

      {/* 2. Business Introduction with Actual Product Photographs */}
      <section className="border-b border-border bg-surface py-10 sm:py-14 lg:py-16">
        <div className="container-site grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 rounded-sm bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-accessible">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {t.hero.eyebrow}
            </p>

            <h1 className="text-hero-fluid mt-4 font-display font-bold tracking-tight text-ink">
              {heroHeadline}
            </h1>

            <p className="mt-3 font-devanagari text-base font-medium text-accent-accessible sm:text-lg">
              “{settings.hero_tagline_mr}”
            </p>

            <p className="text-lead-fluid mt-4 max-w-prose text-ink-secondary">
              {intro}
            </p>

            {/* Primary buttons: View Products, Get a Quote, Call Now, WhatsApp */}
            <div className="mt-7 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
              <Link
                href="/products"
                className={buttonClasses({
                  variant: "primary",
                  size: "lg",
                  className: "min-h-12 whitespace-nowrap px-3 font-sans text-sm tracking-normal normal-case sm:px-6",
                })}
              >
                {t.common.viewProducts}
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>

              <Link
                href="/contact"
                className={buttonClasses({
                  variant: "dark",
                  size: "lg",
                  className: "min-h-12 whitespace-nowrap px-3 font-sans text-sm tracking-normal normal-case sm:px-6",
                })}
              >
                {t.common.getQuote}
              </Link>

              <a
                href={`tel:${settings.phone_e164}`}
                className={buttonClasses({
                  variant: "outline",
                  size: "lg",
                  className: "min-h-12 whitespace-nowrap px-3 font-sans text-sm tracking-normal normal-case sm:px-6",
                })}
              >
                <Phone className="h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
                {t.common.callNow}
              </a>

              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses({
                  variant: "outline",
                  size: "lg",
                  className: "min-h-12 whitespace-nowrap border-emerald-700/40 px-3 font-sans text-sm tracking-normal text-emerald-800 normal-case hover:bg-emerald-50 sm:px-6",
                })}
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t.common.enquireWhatsApp}
              </a>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-3 lg:col-span-6">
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
          </div>
        </div>
      </section>

      {/* 3. Product Categories */}
      <section className="border-b border-border bg-canvas py-12 sm:py-16">
        <div className="container-site">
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
                className="group flex flex-col overflow-hidden rounded-sm border border-border bg-surface transition-colors hover:border-accent-accessible"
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
                  <p className="mt-1 line-clamp-2 hidden text-xs leading-5 text-ink-muted sm:block">
                    {pickLocalized(
                      locale,
                      cat.description,
                      cat.description_mr,
                      cat.description_hi
                    )}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Products */}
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
            <Link
              href="/products"
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent-accessible hover:underline"
            >
              {t.home.categoriesCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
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

      {/* 5. Why Choose Trilochan RCC */}
      <section className="border-b border-border bg-canvas py-12 sm:py-16">
        <div className="container-site">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
              {t.home.valuesLabel}
            </p>
            <h2 className="text-display-fluid mt-1 font-display font-bold text-ink">
              {t.home.valuesHeading}
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {t.home.values.map((item, idx) => {
              const Icon = valueIcons[idx] ?? ShieldCheck;
              return (
                <div
                  key={item.index}
                  className="rounded-sm border border-border bg-surface p-6"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-accent-soft text-accent-accessible">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-ink-secondary">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Product Requirement Estimator */}
      <section id="estimator" className="border-b border-border bg-surface py-12 sm:py-16">
        <div className="container-site">
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
                Planning Tool
              </p>
              <h2 className="text-display-fluid mt-1 font-display font-bold text-ink">
                Estimate Your Compound Wall
              </h2>
            </div>
            <Link
              href="/estimator"
              className="text-sm font-semibold text-accent-accessible hover:underline"
            >
              Open full estimator page →
            </Link>
          </div>
          <WallEstimator
            settings={estimatorSettings}
            whatsappNumber={settings.whatsapp_number}
          />
        </div>
      </section>

      {/* 7. How to Order */}
      <section className="border-b border-border bg-canvas py-12 sm:py-16">
        <div className="container-site">
          <div className="max-w-2xl">
            <h2 className="text-display-fluid font-display font-bold text-ink">
              {t.home.howToOrderHeading}
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">
              {t.home.howToOrderSubtitle}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {t.home.steps.map((step) => (
              <div
                key={step.num}
                className="rounded-sm border border-border bg-surface p-5"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-accent-accessible text-sm font-bold text-white">
                  {step.num}
                </span>
                <h3 className="mt-3 font-display text-base font-bold text-ink">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-ink-secondary">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Gallery */}
      <section className="border-b border-border bg-surface py-12 sm:py-16">
        <div className="container-site">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-accent-accessible uppercase">
                {t.home.galleryLabel}
              </p>
              <h2 className="text-display-fluid mt-1 font-display font-bold text-ink">
                {t.home.galleryHeading}
              </h2>
            </div>
            <Link
              href="/gallery"
              className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-accent-accessible hover:underline"
            >
              {t.home.galleryCta}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            {galleryPreview.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                href="/gallery"
                className="group overflow-hidden rounded-sm border border-border bg-canvas"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-surface-muted">
                  <SafeImage
                    src={item.url}
                    alt={item.alt_text || item.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 1023px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 md:group-hover:scale-105"
                  />
                </div>
                <p className="truncate p-3 text-xs font-semibold text-ink sm:text-sm">
                  {pickLocalized(locale, item.title, item.title_mr, item.title_hi)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Frequently Asked Questions */}
      <section className="border-b border-border bg-canvas py-12 sm:py-16">
        <div className="container-site max-w-4xl">
          <div className="mb-7 text-center">
            <h2 className="text-display-fluid font-display font-bold text-ink">
              {t.home.faqHeading}
            </h2>
            <p className="mt-1.5 text-sm text-ink-muted">{t.home.faqSubtitle}</p>
          </div>
          <FaqAccordion faqs={t.home.faqs} />
        </div>
      </section>

      {/* 10. Contact and Location */}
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

            <dl className="divide-y divide-border rounded-sm border border-border bg-canvas text-sm">
              <div className="flex items-start gap-3 p-4">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-ink-muted">{t.home.contactPersonLabel}</dt>
                  <dd className="font-semibold text-ink">{settings.contact_person}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-ink-muted">{t.home.phoneLabel}</dt>
                  <dd>
                    <a
                      href={`tel:${settings.phone_e164}`}
                      className="font-semibold text-ink hover:text-accent-accessible"
                    >
                      {settings.phone_display}
                    </a>
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-ink-muted">{t.home.addressLabel}</dt>
                  <dd className="font-medium text-ink">{address}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
                <div>
                  <dt className="text-xs text-ink-muted">{t.home.hoursLabel}</dt>
                  <dd className="text-ink-secondary">
                    {settings.working_hours || t.home.hoursFallback}
                  </dd>
                </div>
              </div>
            </dl>

            <ContactQuickTools
              phoneDisplay={settings.phone_display}
              phoneE164={settings.phone_e164}
            />

            <a
              href={settings.google_maps_url}
              target="_blank"
              rel="noopener noreferrer"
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
