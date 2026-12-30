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
    "Cement pots in Boisar",
    "Garden benches in Boisar",
    "RCC compound walls in Palghar",
    "Cement planters in Boisar",
    "Cement jali in Palghar",
    "Precast concrete products in Boisar",
  ],
} as const;
