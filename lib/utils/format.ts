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
