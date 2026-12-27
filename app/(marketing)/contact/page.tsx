import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactContent } from "@/components/sections/ContactContent";
import { Skeleton } from "@/components/ui/Skeleton";
import { getSiteSettings } from "@/services/data-service";

export const metadata: Metadata = {
  title: "Contact & Enquiries",
  description:
    "Contact Trilochan RCC (S.K. Gharat) at +91 9503920884 — Boisar East, Chilhar Road, Palghar, Maharashtra. Request a quote for cement and RCC products.",
  alternates: { canonical: "/contact" },
};

async function ContactLoader({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; message?: string }>;
}) {
  const [params, settings] = await Promise.all([
    searchParams,
    getSiteSettings(),
  ]);
  return (
    <ContactContent
      settings={settings}
      initialProduct={params.product ?? ""}
      initialMessage={params.message ?? ""}
    />
  );
}

export default function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; message?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[84rem] px-5 pb-24 pt-32 sm:px-8 lg:px-12">
          <Skeleton className="h-12 w-1/2" />
          <Skeleton className="mt-8 h-96 w-full" />
        </div>
      }
    >
      <ContactLoader searchParams={searchParams} />
    </Suspense>
  );
}
