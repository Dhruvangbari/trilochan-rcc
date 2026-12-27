import type { AvailabilityStatus, Locale } from "@/types/database";

export function formatPrice(price: number | null, fallbackLabel?: string | null): string {
  if (price === null || Number.isNaN(Number(price))) {
    return fallbackLabel?.trim() || "Request a Quote";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(price));
}

export function formatDate(iso: string, locale: Locale = "en"): string {
  const tag = locale === "mr" ? "mr-IN" : locale === "hi" ? "hi-IN" : "en-IN";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(tag, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function getAvailabilityStyle(status: AvailabilityStatus): {
  bg: string;
  ink: string;
} {
  switch (status) {
    case "in_stock":
      return {
        bg: "bg-status-available-bg",
        ink: "text-status-available-ink",
      };
    case "made_to_order":
      return {
        bg: "bg-status-order-bg",
        ink: "text-status-order-ink",
      };
    case "out_of_stock":
      return {
        bg: "bg-status-out-bg",
        ink: "text-status-out-ink",
      };
  }
}

export function pickLocalized(
  locale: Locale,
  en: string | null | undefined,
  mr?: string | null,
  hi?: string | null
): string {
  if (locale === "mr" && mr && mr.trim().length > 0) return mr;
  if (locale === "hi" && hi && hi.trim().length > 0) return hi;
  return en ?? "";
}

export const TRACKING_STATUS_ORDER = [
  "enquiry_received",
  "under_review",
  "quotation_prepared",
  "awaiting_confirmation",
  "production_in_progress",
  "ready_for_dispatch",
  "dispatched",
  "completed",
] as const;

export function getTrackingStatusLabel(status: string): string {
  switch (status) {
    case "enquiry_received":
      return "Enquiry Received";
    case "under_review":
      return "Under Review";
    case "quotation_prepared":
      return "Quotation Prepared";
    case "awaiting_confirmation":
      return "Awaiting Customer Confirmation";
    case "production_in_progress":
      return "Production in Progress";
    case "ready_for_dispatch":
      return "Ready for Dispatch";
    case "dispatched":
      return "Dispatched";
    case "completed":
      return "Completed";
    default:
      return "Enquiry Received";
  }
}

export function getProjectCategoryLabel(category: string): string {
  switch (category) {
    case "residential":
      return "Residential";
    case "commercial":
      return "Commercial";
    case "industrial":
      return "Industrial";
    case "compound_wall":
      return "Compound Wall";
    case "custom_rcc":
      return "Custom RCC";
    default:
      return category;
  }
}

export function generateReferenceCode(prefix = "TRCC"): string {
  const year = new Date().getFullYear();
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `${prefix}-${year}-${suffix}`;
}
