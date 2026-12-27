/**
 * Verified baseline business configuration for Trilochan RCC.
 */

export const siteConfig = {
  businessName: "Trilochan RCC",
  businessNameMr: "त्रिलोचन आर. सी. सी.",
  contactPerson: "S.K. Gharat",
  phoneDisplay: "+91 9503920884",
  phoneE164: "+919503920884",
  whatsappNumber: "919503920884",
  address: "Boisar East, Chilhar Road, Palghar, Maharashtra, India.",
  industry: "Cement products, RCC products and precast concrete products",
  heroHeadline: "Quality Cement & RCC Products in Boisar",
  marathiTagline: "उत्तम दर्जा, वेळेत सेवा, ग्राहक समाधान हीच आमची ओळख!",
  values: [
    "Superior Quality",
    "Timely Service",
    "Customer Satisfaction",
  ],
  targetAudience: [
    "Homeowners",
    "Contractors",
    "Builders",
    "Housing Societies",
    "Landscapers",
    "Industrial Customers",
  ],
  defaultLocale: "en" as const,
  locales: ["en", "mr", "hi"] as const,
  defaultMapsUrl:
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL?.trim() ||
    "https://www.google.com/maps/search/?api=1&query=Boisar+East+Chilhar+Road+Palghar+Maharashtra+India",
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ||
    "http://localhost:3000",
} as const;

export const LANGUAGE_COOKIE_NAME = "trilochan_lang";
export const DEMO_ADMIN_COOKIE_NAME = "trilochan_demo_admin";
