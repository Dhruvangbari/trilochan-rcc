"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MapPin, MessageCircle, X } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonClasses } from "@/components/ui/Button";
import { useLanguage } from "@/hooks/useLanguage";
import { getProjectCategoryLabel, pickLocalized } from "@/lib/utils/format";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { cn } from "@/lib/utils/cn";
import type { Project, ProjectCategory } from "@/types/database";

const PROJECT_CATEGORIES: Array<{ value: "all" | ProjectCategory; label: string }> = [
  { value: "all", label: "All Projects" },
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "industrial", label: "Industrial" },
  { value: "compound_wall", label: "Compound Wall" },
  { value: "custom_rcc", label: "Custom RCC" },
];

export function ProjectsClient({
  projects,
  whatsappNumber,
}: {
  projects: Project[];
  whatsappNumber: string;
}) {
  const { locale } = useLanguage();
  const [category, setCategory] = useState<"all" | ProjectCategory>("all");
  const [active, setActive] = useState<Project | null>(null);
  const [showBefore, setShowBefore] = useState(false);

  const filtered = useMemo(() => {
    if (category === "all") return projects;
    return projects.filter((p) => p.category === category);
  }, [projects, category]);

  const waHref = buildWhatsAppUrl(
    buildGeneralEnquiryMessage("project references and similar RCC work"),
    whatsappNumber
  );

  return (
    <div>
      {/* Filter chips */}
      <div className="flex flex-wrap gap-2">
        {PROJECT_CATEGORIES.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setCategory(item.value)}
            className={cn(
              "min-h-10 rounded-sm border px-3.5 text-xs font-semibold transition-colors sm:text-sm",
              category === item.value
                ? "border-charcoal-900 bg-charcoal-900 text-white"
                : "border-border-strong bg-surface text-ink-secondary hover:border-ink hover:text-ink"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Verified project photographs coming soon"
            description="We only publish authentic, owner-approved Trilochan RCC project photos — never stock photography. Browse our real product catalogue or contact us directly for references."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Link
                  href="/products"
                  className={buttonClasses({
                    variant: "primary",
                    size: "md",
                    className: "min-h-11 font-sans text-sm tracking-normal normal-case",
                  })}
                >
                  Browse Products
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses({
                    variant: "outline",
                    size: "md",
                    className: "min-h-11 font-sans text-sm tracking-normal normal-case",
                  })}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Request References
                </a>
              </div>
            }
          />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => {
            const title = pickLocalized(locale, project.title, project.title_mr, project.title_hi);
            const desc = pickLocalized(
              locale,
              project.description,
              project.description_mr,
              project.description_hi
            );
            return (
              <article
                key={project.id}
                className="flex flex-col overflow-hidden rounded-sm border border-border bg-surface transition-colors hover:border-accent-accessible"
              >
                <button
                  type="button"
                  onClick={() => {
                    setActive(project);
                    setShowBefore(false);
                  }}
                  className="group relative aspect-[4/3] w-full overflow-hidden bg-surface-muted text-left"
                >
                  <SafeImage
                    src={project.image_url}
                    alt={project.image_alt || title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 md:group-hover:scale-105"
                  />
                  <span className="absolute left-3 top-3 rounded-sm bg-charcoal-900/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                    {getProjectCategoryLabel(project.category)}
                  </span>
                </button>
                <div className="flex flex-1 flex-col p-4">
                  <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
                  {project.location ? (
                    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-ink-muted">
                      <MapPin className="h-3.5 w-3.5 text-accent-accessible" aria-hidden="true" />
                      {project.location}
                    </p>
                  ) : null}
                  {desc ? (
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-ink-secondary">
                      {desc}
                    </p>
                  ) : null}
                  {project.products_used ? (
                    <p className="mt-auto pt-3 text-xs text-ink-muted">
                      <strong className="text-ink">Products:</strong> {project.products_used}
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Project Lightbox Modal */}
      {active ? (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-charcoal-950/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={() => setActive(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-sm bg-surface p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-accent-accessible">
                  {getProjectCategoryLabel(active.category)}
                </p>
                <h2 className="mt-0.5 font-display text-xl font-bold text-ink">
                  {pickLocalized(locale, active.title, active.title_mr, active.title_hi)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label="Close project preview"
                className="flex h-10 w-10 shrink-0 items-center justify-center border border-border-strong hover:border-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {active.before_image_url ? (
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowBefore(false)}
                  className={cn(
                    "min-h-9 rounded-sm border px-3 text-xs font-semibold",
                    !showBefore
                      ? "border-charcoal-900 bg-charcoal-900 text-white"
                      : "border-border-strong text-ink-secondary"
                  )}
                >
                  After / Final
                </button>
                <button
                  type="button"
                  onClick={() => setShowBefore(true)}
                  className={cn(
                    "min-h-9 rounded-sm border px-3 text-xs font-semibold",
                    showBefore
                      ? "border-charcoal-900 bg-charcoal-900 text-white"
                      : "border-border-strong text-ink-secondary"
                  )}
                >
                  Before
                </button>
              </div>
            ) : null}

            <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-sm bg-surface-muted">
              <SafeImage
                src={showBefore && active.before_image_url ? active.before_image_url : active.image_url}
                alt={active.image_alt || active.title}
                fill
                sizes="(max-width: 768px) 100vw, 720px"
                className="object-contain"
              />
            </div>

            {active.location ? (
              <p className="mt-4 flex items-center gap-1.5 text-sm font-medium text-ink">
                <MapPin className="h-4 w-4 text-accent-accessible" aria-hidden="true" />
                {active.location}
              </p>
            ) : null}
            {active.description ? (
              <p className="mt-2 text-sm leading-6 text-ink-secondary">
                {pickLocalized(locale, active.description, active.description_mr, active.description_hi)}
              </p>
            ) : null}
            {active.products_used ? (
              <p className="mt-2 text-sm text-ink-secondary">
                <strong className="text-ink">Products used:</strong> {active.products_used}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
