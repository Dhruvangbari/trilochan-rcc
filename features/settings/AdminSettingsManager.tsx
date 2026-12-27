"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ImageUploadField } from "@/features/admin/ImageUploadField";
import { updateSiteSettingsAction } from "@/features/admin/actions";
import type { SiteSettings } from "@/types/database";

export function AdminSettingsManager({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    business_name: initialSettings.business_name,
    business_name_mr: initialSettings.business_name_mr,
    contact_person: initialSettings.contact_person,
    phone_display: initialSettings.phone_display,
    phone_e164: initialSettings.phone_e164,
    whatsapp_number: initialSettings.whatsapp_number,
    email: initialSettings.email ?? "",
    address: initialSettings.address,
    address_mr: initialSettings.address_mr ?? "",
    address_hi: initialSettings.address_hi ?? "",
    working_hours: initialSettings.working_hours ?? "",
    google_maps_url: initialSettings.google_maps_url,
    google_maps_embed_url: initialSettings.google_maps_embed_url ?? "",
    hero_headline: initialSettings.hero_headline,
    hero_headline_mr: initialSettings.hero_headline_mr ?? "",
    hero_headline_hi: initialSettings.hero_headline_hi ?? "",
    hero_tagline_mr: initialSettings.hero_tagline_mr,
    business_intro: initialSettings.business_intro,
    business_intro_mr: initialSettings.business_intro_mr ?? "",
    business_intro_hi: initialSettings.business_intro_hi ?? "",
    logo_url: initialSettings.logo_url ?? "",
    hero_image_url: initialSettings.hero_image_url ?? "",
    footer_note: initialSettings.footer_note ?? "",
    seo_default_title: initialSettings.seo_default_title,
    seo_default_description: initialSettings.seo_default_description,
    google_site_verification: initialSettings.google_site_verification ?? "",
    instagram: initialSettings.social_links?.instagram ?? "",
    facebook: initialSettings.social_links?.facebook ?? "",
    pincodes_text: (initialSettings.serviceable_pincodes ?? [])
      .map((p) =>
        [p.pincode, p.area, p.estimated_note ?? ""].filter(Boolean).join(" | ")
      )
      .join("\n"),
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const res = await updateSiteSettingsAction({
      business_name: form.business_name,
      business_name_mr: form.business_name_mr,
      contact_person: form.contact_person,
      phone_display: form.phone_display,
      phone_e164: form.phone_e164,
      whatsapp_number: form.whatsapp_number,
      email: form.email || null,
      address: form.address,
      address_mr: form.address_mr || null,
      address_hi: form.address_hi || null,
      working_hours: form.working_hours || null,
      google_maps_url: form.google_maps_url,
      google_maps_embed_url: form.google_maps_embed_url || null,
      hero_headline: form.hero_headline,
      hero_headline_mr: form.hero_headline_mr || null,
      hero_headline_hi: form.hero_headline_hi || null,
      hero_tagline_mr: form.hero_tagline_mr,
      business_intro: form.business_intro,
      business_intro_mr: form.business_intro_mr || null,
      business_intro_hi: form.business_intro_hi || null,
      logo_url: form.logo_url || null,
      hero_image_url: form.hero_image_url || null,
      footer_note: form.footer_note || null,
      seo_default_title: form.seo_default_title,
      seo_default_description: form.seo_default_description,
      google_site_verification: form.google_site_verification || null,
      social_links: {
        instagram: form.instagram || null,
        facebook: form.facebook || null,
      },
      serviceable_pincodes: form.pincodes_text
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [pincode, area, estimated_note] = line.split("|").map((s) => s.trim());
          return {
            pincode: pincode ?? "",
            area: area || "Serviceable area",
            estimated_note: estimated_note || null,
          };
        })
        .filter((entry) => /^[1-9][0-9]{5}$/.test(entry.pincode)),
    });
    setSaving(false);
    if (!res.ok) {
      setMessage({ type: "err", text: res.error || "Failed to save settings." });
      return;
    }
    setMessage({ type: "ok", text: "Website content, translations, and SEO saved." });
    router.refresh();
  }

  const field = (label: string, key: keyof typeof form, type = "text") => (
    <div>
      <label className="mb-1 block text-xs font-semibold text-ink-secondary">
        {label}
      </label>
      <input
        type={type}
        value={form[key]}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        className="min-h-11 w-full rounded-sm border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
      />
    </div>
  );

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          Content, Contact &amp; SEO
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Edit contact details, homepage text in English / Marathi / Hindi,
          images, Google Maps links, and SEO metadata without touching code.
        </p>
      </div>

      {message ? (
        <div
          role="status"
          className={
            message.type === "ok"
              ? "border border-emerald-700/30 bg-status-available-bg px-4 py-3 text-xs text-status-available-ink"
              : "border border-accent/40 bg-terracotta-100 px-4 py-3 text-xs text-terracotta-700"
          }
        >
          {message.text}
        </div>
      ) : null}

      <section className="space-y-4 rounded-sm border border-border bg-surface p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold">Business &amp; Contact Information</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {field("Business Name (English)", "business_name")}
          {field("Business Name (Marathi)", "business_name_mr")}
          {field("Contact Person", "contact_person")}
          {field("Display Phone", "phone_display")}
          {field("Phone E.164 (+91...)", "phone_e164")}
          {field("WhatsApp Number (digits only)", "whatsapp_number")}
          {field("Email (optional)", "email", "email")}
          {field("Working Hours (optional)", "working_hours")}
        </div>
        {field("Address (English)", "address")}
        <div className="grid gap-4 md:grid-cols-2">
          {field("Address (Marathi)", "address_mr")}
          {field("Address (Hindi)", "address_hi")}
          {field("Google Maps Directions URL", "google_maps_url", "url")}
          {field("Google Maps Embed URL (optional)", "google_maps_embed_url", "url")}
        </div>
      </section>

      <section className="space-y-4 rounded-sm border border-border bg-surface p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold">Homepage Text &amp; Translations</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {field("Main Headline (English)", "hero_headline")}
          {field("Main Headline (Marathi)", "hero_headline_mr")}
          {field("Main Headline (Hindi)", "hero_headline_hi")}
        </div>
        {field("Marathi Tagline", "hero_tagline_mr")}
        <div>
          <label className="mb-1 block text-xs font-semibold text-ink-secondary">
            Business Introduction (English)
          </label>
          <textarea
            rows={3}
            value={form.business_intro}
            onChange={(e) => setForm((f) => ({ ...f, business_intro: e.target.value }))}
            className="w-full rounded-sm border border-border-strong bg-canvas px-3 py-2 text-base text-ink sm:text-sm"
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-secondary">
              Business Introduction (Marathi)
            </label>
            <textarea
              rows={3}
              value={form.business_intro_mr}
              onChange={(e) => setForm((f) => ({ ...f, business_intro_mr: e.target.value }))}
              className="w-full rounded-sm border border-border-strong bg-canvas px-3 py-2 text-base text-ink sm:text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-ink-secondary">
              Business Introduction (Hindi)
            </label>
            <textarea
              rows={3}
              value={form.business_intro_hi}
              onChange={(e) => setForm((f) => ({ ...f, business_intro_hi: e.target.value }))}
              className="w-full rounded-sm border border-border-strong bg-canvas px-3 py-2 text-base text-ink sm:text-sm"
            />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            {field("Main Banner Photo URL", "hero_image_url")}
            <ImageUploadField
              label="Upload Banner Photo"
              bucket="site-media"
              onUploaded={(url) => setForm((f) => ({ ...f, hero_image_url: url }))}
            />
          </div>
          <div className="space-y-2">
            {field("Logo URL (optional)", "logo_url")}
            <ImageUploadField
              label="Upload Logo"
              bucket="site-media"
              onUploaded={(url) => setForm((f) => ({ ...f, logo_url: url }))}
            />
          </div>
        </div>
        {field("Footer Note", "footer_note")}
      </section>

      <section className="space-y-4 rounded-sm border border-border bg-surface p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold">SEO &amp; Social Links</h2>
        {field("Default SEO Title", "seo_default_title")}
        <div>
          <label className="mb-1 block text-xs font-semibold text-ink-secondary">
            Default SEO Description
          </label>
          <textarea
            rows={2}
            value={form.seo_default_description}
            onChange={(e) => setForm((f) => ({ ...f, seo_default_description: e.target.value }))}
            className="w-full rounded-sm border border-border-strong bg-canvas px-3 py-2 text-base text-ink sm:text-sm"
          />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {field("Google Search Console Token", "google_site_verification")}
          {field("Instagram URL", "instagram", "url")}
          {field("Facebook URL", "facebook", "url")}
        </div>
        <div>
          <label
            htmlFor="settings-pincodes"
            className="mb-1 block text-xs font-medium text-ink-secondary"
          >
            Serviceable Delivery PIN Codes (one per line: PIN | Area | Optional Note)
          </label>
          <textarea
            id="settings-pincodes"
            rows={3}
            value={form.pincodes_text}
            onChange={(e) => setForm((f) => ({ ...f, pincodes_text: e.target.value }))}
            placeholder={"401501 | Boisar East | Confirm schedule on enquiry"}
            className="w-full rounded-sm border border-border-strong bg-canvas px-3 py-2 font-mono text-base text-ink sm:text-xs"
          />
          <p className="mt-1 text-xs text-ink-muted">
            Leave empty until delivery zones are verified. Customers will be
            asked to call or WhatsApp to confirm delivery.
          </p>
        </div>
      </section>

      <Button type="submit" disabled={saving} size="lg" className="min-h-12 font-sans text-sm tracking-normal normal-case">
        <Save className="h-4 w-4" aria-hidden="true" />
        {saving ? "Saving…" : "Save All Settings"}
      </Button>
    </form>
  );
}
