import { en, type Dictionary } from "./en";
import { mr } from "./mr";
import { hi } from "./hi";
import type { Locale } from "@/types/database";

export type { Dictionary };

export const dictionaries: Record<Locale, Dictionary> = {
  en,
  mr,
  hi,
};

export const localeLabels: Record<Locale, { short: string; native: string }> = {
  en: { short: "EN", native: "English" },
  mr: { short: "मराठी", native: "मराठी" },
  hi: { short: "हिन्दी", native: "हिन्दी" },
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries.en;
}

export function normalizeLocale(raw?: string | null): Locale {
  if (raw === "mr" || raw === "hi" || raw === "en") return raw;
  return "en";
}
