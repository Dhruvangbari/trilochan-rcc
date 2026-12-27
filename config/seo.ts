import { siteConfig } from "./site";

export const seoConfig = {
  defaultTitle:
    "Trilochan RCC — Cement, RCC & Precast Concrete Products in Boisar, Palghar",
  titleTemplate: `%s | ${siteConfig.businessName}`,
  defaultDescription:
    "Trilochan RCC (त्रिलोचन आर. सी. सी.) in Boisar East, Chilhar Road, Palghar supplies RCC compound walls, cement pots, garden planters, cement garden benches, RCC chamber covers, cement jali, and precast concrete products.",
  keywords: [
    "Trilochan RCC Boisar",
    "RCC products in Boisar",
    "RCC compound wall in Boisar",
    "Cement pots in Boisar",
    "Cement garden benches in Palghar",
    "RCC chamber covers in Boisar",
    "Precast concrete products in Palghar",
    "Cement jali in Boisar",
  ],
} as const;
