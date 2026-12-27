import type { Metadata } from "next";
import { AboutContent } from "@/components/sections/AboutContent";
import { getSiteSettings } from "@/services/data-service";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Trilochan RCC (त्रिलोचन आर. सी. सी.) in Boisar East, Chilhar Road, Palghar — cement, RCC, and precast concrete products built on quality and timely service.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const settings = await getSiteSettings();
  return <AboutContent settings={settings} />;
}
