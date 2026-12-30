import type { Metadata } from "next";
import { getShowroomAnalytics } from "@/services/showroom-service";

export const metadata: Metadata = {
  title: "Admin — Analytics",
  robots: { index: false, follow: false },
};

export default async function AdminAnalyticsPage() {
  const data = await getShowroomAnalytics();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">
          Privacy-Conscious Showroom Analytics
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Aggregated first-party counts from Supabase. Zero cookies, zero personal
          fingerprinting, and outbound contact clicks are tracked separately from
          submitted enquiries.
        </p>
      </div>

      {/* View totals */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-sm border border-border bg-surface p-4">
          <p className="text-xs text-ink-muted">Daily Page Views</p>
          <p className="mt-1 font-display text-3xl font-bold text-ink">{data.dailyViews}</p>
        </div>
        <div className="rounded-sm border border-border bg-surface p-4">
          <p className="text-xs text-ink-muted">Weekly Page Views</p>
          <p className="mt-1 font-display text-3xl font-bold text-ink">{data.weeklyViews}</p>
        </div>
        <div className="rounded-sm border border-border bg-surface p-4">
          <p className="text-xs text-ink-muted">Monthly Page Views</p>
          <p className="mt-1 font-display text-3xl font-bold text-ink">{data.monthlyViews}</p>
        </div>
        <div className="rounded-sm border border-border bg-surface p-4">
          <p className="text-xs text-ink-muted">Enquiry Conversion (30d)</p>
          <p className="mt-1 font-display text-3xl font-bold text-accent-accessible">
            {data.conversionRatePct}%
          </p>
        </div>
      </div>

      {/* Outbound clicks vs Real submitted enquiries */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-sm border border-border bg-surface p-5">
          <h2 className="font-display text-base font-bold text-ink">
            Outbound Contact Clicks (Intent)
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Taps opening phone dialer, WhatsApp, or Google Maps — not confirmed calls.
          </p>
          <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-sm bg-canvas p-3">
              <dt className="text-xs text-ink-muted">Call Clicks</dt>
              <dd className="mt-1 font-display text-2xl font-bold text-ink">
                {data.contactClicks.call}
              </dd>
            </div>
            <div className="rounded-sm bg-canvas p-3">
              <dt className="text-xs text-ink-muted">WhatsApp</dt>
              <dd className="mt-1 font-display text-2xl font-bold text-ink">
                {data.contactClicks.whatsapp}
              </dd>
            </div>
            <div className="rounded-sm bg-canvas p-3">
              <dt className="text-xs text-ink-muted">Directions</dt>
              <dd className="mt-1 font-display text-2xl font-bold text-ink">
                {data.contactClicks.directions}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-sm border border-border bg-surface p-5">
          <h2 className="font-display text-base font-bold text-ink">
            Submitted Website Enquiries (Database)
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Actual form submissions saved securely in PostgreSQL.
          </p>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-sm bg-canvas p-3">
              <dt className="text-xs text-ink-muted">Product Enquiries</dt>
              <dd className="mt-1 font-display text-2xl font-bold text-ink">
                {data.enquiries.product}
              </dd>
            </div>
            <div className="rounded-sm bg-canvas p-3">
              <dt className="text-xs text-ink-muted">Visit Enquiries</dt>
              <dd className="mt-1 font-display text-2xl font-bold text-ink">
                {data.enquiries.visit}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Feature usage, Top Products, Devices */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-sm border border-border bg-surface p-5">
          <h2 className="font-display text-base font-bold text-ink">Showroom Features</h2>
          {data.featureUsage.length === 0 ? (
            <p className="mt-3 text-xs text-ink-muted">No feature events recorded yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs">
              {data.featureUsage.map((f) => (
                <li key={f.label} className="flex justify-between gap-2 border-b border-border pb-1.5">
                  <span className="font-mono text-ink-secondary">{f.label}</span>
                  <strong className="text-ink">{f.count}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-sm border border-border bg-surface p-5">
          <h2 className="font-display text-base font-bold text-ink">Most Viewed Products</h2>
          {data.topProducts.length === 0 ? (
            <p className="mt-3 text-xs text-ink-muted">No product views yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs">
              {data.topProducts.map((p) => (
                <li key={p.label} className="flex justify-between gap-2 border-b border-border pb-1.5">
                  <span className="truncate text-ink-secondary">{p.label}</span>
                  <strong className="shrink-0 text-ink">{p.count}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-sm border border-border bg-surface p-5">
          <h2 className="font-display text-base font-bold text-ink">Device Breakdown</h2>
          {data.deviceBreakdown.length === 0 ? (
            <p className="mt-3 text-xs text-ink-muted">No device breakdown recorded yet.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-xs">
              {data.deviceBreakdown.map((d) => (
                <li key={d.device} className="flex justify-between gap-2 border-b border-border pb-1.5">
                  <span className="capitalize text-ink-secondary">{d.device}</span>
                  <strong className="text-ink">{d.count}</strong>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <p className="text-xs text-ink-muted">
        Total raw events analyzed (capped at latest 5,000):{" "}
        <strong>{data.totalEvents}</strong>.
      </p>
    </div>
  );
}
