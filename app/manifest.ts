import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.businessName} — Cement & RCC Products`,
    short_name: siteConfig.businessName,
    description:
      "Cement, RCC compound walls, pots, planters, garden benches, chamber covers, and jali panels in Boisar East, Palghar.",
    start_url: "/",
    display: "standalone",
    background_color: "#F4F2ED",
    theme_color: "#17191C",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
