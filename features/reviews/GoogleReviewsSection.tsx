import { ExternalLink, MessageSquareQuote, Star } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import type { SiteSettings } from "@/types/database";

/**
 * Genuine Google Reviews section.
 * NEVER fabricates ratings, star counts, or customer reviews.
 */
export function GoogleReviewsSection({ settings }: { settings: SiteSettings }) {
  const hasReviewUrl = Boolean(settings.google_review_url);
  const hasListingUrl = Boolean(settings.google_business_url || settings.google_maps_url);

  return (
    <section className="border-b border-border bg-surface py-12 sm:py-16">
      <div className="container-site max-w-4xl rounded-sm border border-border bg-canvas p-6 text-center sm:p-10">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent-accessible">
          <MessageSquareQuote className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="mt-4 text-xs font-semibold tracking-wider text-accent-accessible uppercase">
          Genuine Customer Feedback
        </p>
        <h2 className="text-display-fluid mt-1 font-display font-bold text-ink">
          Customer Reviews
        </h2>
        <p className="mx-auto mt-2.5 max-w-xl text-sm leading-6 text-ink-secondary">
          We only share authentic feedback from real visitors — never fake
          ratings or invented testimonials.{" "}
          {hasReviewUrl
            ? "Have you visited Trilochan RCC? Share your honest experience on Google."
            : "Visit our Google Maps listing for location details, directions, and genuine customer feedback."}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {hasReviewUrl ? (
            <a
              href={settings.google_review_url!}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({
                variant: "primary",
                size: "md",
                className: "min-h-11 font-sans text-sm tracking-normal normal-case",
              })}
            >
              <Star className="h-4 w-4" aria-hidden="true" />
              Leave a Google Review
            </a>
          ) : null}
          {hasListingUrl ? (
            <a
              href={settings.google_business_url || settings.google_maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses({
                variant: "outline",
                size: "md",
                className: "min-h-11 font-sans text-sm tracking-normal normal-case",
              })}
            >
              View on Google Maps
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
