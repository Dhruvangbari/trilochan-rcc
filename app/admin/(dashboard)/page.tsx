import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Building2,
  FileText,
  FolderTree,
  MessageSquareText,
  Package,
  Truck,
} from "lucide-react";
import { getDashboardSummary } from "@/services/data-service";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Admin Overview",
  robots: { index: false, follow: false },
};

export default async function AdminOverviewPage() {
  const summary = await getDashboardSummary();

  const stats = [
    {
      label: "Products",
      value: summary.totalProducts,
      sub: `${summary.publishedProducts} published · ${summary.draftProducts} draft · ${summary.archivedProducts} archived`,
      href: "/admin/products",
      icon: Package,
    },
    {
      label: "Categories",
      value: summary.totalCategories,
      sub: "Managed dynamically",
      href: "/admin/categories",
      icon: FolderTree,
    },
    {
      label: "New Enquiries",
      value: summary.newEnquiries,
      sub: `${summary.totalEnquiries} total received`,
      href: "/admin/enquiries",
      icon: MessageSquareText,
    },
    {
      label: "Bulk Orders",
      value: summary.bulkEnquiries,
      sub: "Builders, contractors & societies",
      href: "/admin/bulk-orders",
      icon: Truck,
    },
    {
      label: "Pending Quotations",
      value: summary.pendingQuotations,
      sub: "Draft & sent quotations",
      href: "/admin/quotations",
      icon: FileText,
    },
    {
      label: "Projects",
      value: summary.totalProjects,
      sub: "Owner-approved showcase items",
      href: "/admin/projects",
      icon: Building2,
    },
  ];

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Manage Trilochan RCC products, enquiries, bulk orders, estimator
          settings, and website content.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-sm border border-border bg-surface p-5 transition-colors hover:border-accent-accessible"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink-muted uppercase">
                  {stat.label}
                </span>
                <Icon className="h-4 w-4 text-accent-accessible" aria-hidden="true" />
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-ink">
                {stat.value}
              </p>
              <p className="mt-2 flex items-center justify-between gap-2 text-xs text-ink-muted">
                <span className="truncate">{stat.sub}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </p>
            </Link>
          );
        })}
      </div>

      {/* First-party privacy-friendly analytics */}
      <section className="rounded-sm border border-border bg-surface p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-accent-accessible" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-ink">
            Basic Website Activity (First-Party)
          </h2>
        </div>
        <p className="mt-1 text-xs text-ink-muted">
          Anonymous counters only — no tracking cookies or personal data stored.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-sm bg-canvas p-4">
            <p className="text-xs text-ink-muted">Home Views</p>
            <p className="mt-1 font-display text-2xl font-bold text-ink">
              {summary.analytics.totalPageViews}
            </p>
          </div>
          <div className="rounded-sm bg-canvas p-4">
            <p className="text-xs text-ink-muted">Product Views</p>
            <p className="mt-1 font-display text-2xl font-bold text-ink">
              {summary.analytics.totalProductViews}
            </p>
          </div>
          <div className="rounded-sm bg-canvas p-4">
            <p className="text-xs text-ink-muted">WhatsApp Clicks</p>
            <p className="mt-1 font-display text-2xl font-bold text-ink">
              {summary.analytics.totalWhatsAppClicks}
            </p>
          </div>
          <div className="rounded-sm bg-canvas p-4">
            <p className="text-xs text-ink-muted">Estimator Uses</p>
            <p className="mt-1 font-display text-2xl font-bold text-ink">
              {summary.analytics.totalEstimatorUses}
            </p>
          </div>
        </div>
        {summary.analytics.topProducts.length > 0 ? (
          <div className="mt-4 border-t border-border pt-4">
            <p className="text-xs font-semibold text-ink-secondary">
              Most Viewed Products
            </p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {summary.analytics.topProducts.map((tp) => (
                <li key={tp.label} className="flex justify-between gap-2">
                  <span className="truncate text-ink">{tp.label}</span>
                  <span className="font-mono text-xs text-ink-muted">
                    {tp.count} views
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      {/* Availability + Recent enquiries */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-sm border border-border bg-surface p-5 sm:p-6">
          <h2 className="font-display text-lg font-bold text-ink">
            Product Availability
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="border-l-2 border-emerald-700 bg-status-available-bg p-4">
              <p className="text-xs text-status-available-ink">Available</p>
              <p className="mt-1 font-display text-2xl font-bold text-status-available-ink">
                {summary.availability.in_stock}
              </p>
            </div>
            <div className="border-l-2 border-amber-700 bg-status-order-bg p-4">
              <p className="text-xs text-status-order-ink">Confirm on Enquiry</p>
              <p className="mt-1 font-display text-2xl font-bold text-status-order-ink">
                {summary.availability.made_to_order}
              </p>
            </div>
            <div className="border-l-2 border-accent-accessible bg-status-out-bg p-4">
              <p className="text-xs text-status-out-ink">Unavailable</p>
              <p className="mt-1 font-display text-2xl font-bold text-status-out-ink">
                {summary.availability.out_of_stock}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-sm border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-ink">
              Recent Enquiries
            </h2>
            <Link
              href="/admin/enquiries"
              className="text-xs font-semibold text-accent-accessible hover:underline"
            >
              View All →
            </Link>
          </div>
          {summary.recentEnquiries.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">
              No customer enquiries received yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border text-sm">
              {summary.recentEnquiries.map((e) => (
                <li
                  key={e.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <div>
                    <p className="font-semibold text-ink">
                      {e.full_name}
                      {e.enquiry_type === "bulk" ? (
                        <span className="ml-2 rounded-sm bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent-accessible uppercase">
                          Bulk
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {e.product_name} · {e.mobile}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block rounded-sm bg-surface-muted px-2 py-0.5 text-[10px] font-semibold uppercase">
                      {e.status}
                    </span>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      {formatDate(e.created_at)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
