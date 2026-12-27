"use client";

import Link from "next/link";
import { MapPin, MessageCircle, Phone, User } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { buttonClasses } from "@/components/ui/Button";
import { useLanguage } from "@/hooks/useLanguage";
import { pickLocalized } from "@/lib/utils/format";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { SiteSettings } from "@/types/database";

export function AboutContent({ settings }: { settings: SiteSettings }) {
  const { t, locale } = useLanguage();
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
    <div className="container-site pb-20 pt-10 sm:pt-14">
      <div className="max-w-3xl">
        <p className="font-mono text-[11px] font-medium tracking-[0.18em] text-accent-accessible uppercase">
          {settings.business_name} · {settings.business_name_mr}
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-ink sm:text-6xl">
          {t.about.title}
        </h1>
        <p className="mt-5 text-base leading-7 text-ink-secondary sm:text-lg">
          {t.about.subtitle}
        </p>
      </div>

      <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="relative aspect-[16/10] border border-border-strong bg-surface-muted lg:col-span-7">
          <SafeImage
            src="/images/products/trilochan-rcc-casting-yard-planters-display.webp"
            alt="Trilochan RCC casting yard displaying cement planters, pots, and pedestal urns"
            fill
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover"
          />
        </div>
        <div className="lg:col-span-5">
          <p className="border-l-2 border-accent pl-4 font-devanagari text-lg font-medium leading-8 text-ink">
            “{settings.hero_tagline_mr}”
          </p>
          <p className="mt-6 text-sm leading-7 text-ink-secondary sm:text-base">
            {intro}
          </p>
          <p className="mt-4 text-xs leading-6 text-ink-muted">
            {t.about.factNote}
          </p>
        </div>
      </div>

      {/* Values */}
      <section className="mt-20 border-t border-border pt-14">
        <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          {t.about.valuesHeading}
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {t.home.values.map((v) => (
            <div key={v.index} className="border border-border bg-surface p-7">
              <span className="font-mono text-xs text-accent-accessible">
                {v.index}
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold text-ink">
                {v.title}
              </h3>
              <p className="mt-2.5 text-sm leading-6 text-ink-muted">{v.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quality & Audience */}
      <section className="mt-20 grid gap-10 border-t border-border pt-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="font-display text-2xl font-bold text-ink sm:text-3xl">
            {t.about.qualityHeading}
          </h2>
          <p className="mt-4 text-sm leading-7 text-ink-secondary sm:text-base">
            {t.about.qualityBody}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({ variant: "primary" })}
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {t.common.enquireWhatsApp}
            </a>
            <Link
              href="/products"
              className={buttonClasses({ variant: "outline" })}
            >
              {t.hero.primaryCta}
            </Link>
          </div>
        </div>

        <div className="border border-border-strong bg-surface p-7 lg:col-span-5">
          <h2 className="font-mono text-[11px] font-medium tracking-[0.16em] text-ink-muted uppercase">
            {t.about.audienceHeading}
          </h2>
          <ul className="mt-4 divide-y divide-border text-sm font-medium text-ink">
            {t.about.audiences.map((aud) => (
              <li key={aud} className="py-3">
                {aud}
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-2.5 border-t border-border pt-5 text-xs text-ink-secondary">
            <p className="flex items-center gap-2">
              <User className="h-3.5 w-3.5 text-accent-accessible" aria-hidden="true" />
              {settings.contact_person}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-accent-accessible" aria-hidden="true" />
              <a href={`tel:${settings.phone_e164}`} className="hover:underline">
                {settings.phone_display}
              </a>
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-accessible" aria-hidden="true" />
              <span>{address}</span>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
