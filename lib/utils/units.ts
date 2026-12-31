import type { Locale } from "@/types/database";

export type DimensionUnit = "cm" | "mm" | "in" | "ft";

export type DimensionFieldKey =
  | "height_cm"
  | "width_cm"
  | "depth_cm"
  | "diameter_cm"
  | "inner_diameter_cm"
  | "base_diameter_cm"
  | "wall_thickness_cm"
  | "seat_height_cm"
  | "seat_depth_cm"
  | "panel_height_cm"
  | "panel_width_cm";

const FACTORS_FROM_CM: Record<DimensionUnit, number> = {
  cm: 1,
  mm: 10,
  in: 1 / 2.54,
  ft: 1 / 30.48,
};

/**
 * Converts a stored centimetre measurement into the requested display unit
 * without mutating the underlying database value.
 */
export function convertFromCm(valueCm: number, unit: DimensionUnit): number {
  const raw = valueCm * FACTORS_FROM_CM[unit];
  if (unit === "mm") return Math.round(raw);
  if (unit === "cm") return Math.round(raw * 10) / 10;
  return Math.round(raw * 100) / 100;
}

export function formatDimension(valueCm: number | null | undefined, unit: DimensionUnit): string | null {
  if (valueCm === null || valueCm === undefined || !Number.isFinite(valueCm) || valueCm <= 0) {
    return null;
  }
  const v = convertFromCm(valueCm, unit);
  return `${v} ${unit}`;
}

export const DIMENSION_LABELS: Record<DimensionFieldKey, Record<Locale, string>> = {
  height_cm: { en: "Overall Height", mr: "एकूण उंची", hi: "कुल ऊँचाई" },
  width_cm: { en: "Overall Width", mr: "एकूण रुंदी", hi: "कुल चौड़ाई" },
  depth_cm: { en: "Overall Depth", mr: "एकूण खोली", hi: "कुल गहराई" },
  diameter_cm: { en: "Outer Diameter", mr: "बाहेरील व्यास", hi: "बाहरी व्यास" },
  inner_diameter_cm: { en: "Inner Diameter", mr: "आतील व्यास", hi: "आंतरिक व्यास" },
  base_diameter_cm: { en: "Base Diameter", mr: "तळाचा व्यास", hi: "आधार व्यास" },
  wall_thickness_cm: { en: "Wall Thickness", mr: "भिंतीची जाडी", hi: "दीवार की मोटाई" },
  seat_height_cm: { en: "Seat Height", mr: "आसनाची उंची", hi: "सीट की ऊँचाई" },
  seat_depth_cm: { en: "Seat Depth", mr: "आसनाची खोली", hi: "सीट की गहराई" },
  panel_height_cm: { en: "Panel Height", mr: "पॅनेल उंची", hi: "पैनल ऊँचाई" },
  panel_width_cm: { en: "Panel Width", mr: "पॅनेल रुंदी", hi: "पैनल चौड़ाई" },
};

export function getDimensionLabel(key: DimensionFieldKey, locale: Locale = "en"): string {
  return DIMENSION_LABELS[key]?.[locale] ?? DIMENSION_LABELS[key].en;
}

export function formatWeightKg(weightKg: number | null | undefined): string | null {
  if (weightKg === null || weightKg === undefined || !Number.isFinite(weightKg) || weightKg <= 0) {
    return null;
  }
  return `${Math.round(weightKg * 10) / 10} kg`;
}

/**
 * Computes a relative 3D scale multiplier comparing a verified product height (cm)
 * against a procedural model's nominal unit height (m in scene space).
 * Returns 1 when no verified height is available.
 */
export function computeVerifiedScaleFactor(
  verifiedHeightCm: number | null | undefined,
  nominalSceneHeight: number
): number {
  if (
    !verifiedHeightCm ||
    !Number.isFinite(verifiedHeightCm) ||
    verifiedHeightCm <= 0 ||
    nominalSceneHeight <= 0
  ) {
    return 1;
  }
  const targetMeters = verifiedHeightCm / 100;
  return Math.min(4, Math.max(0.25, targetMeters / nominalSceneHeight));
}
