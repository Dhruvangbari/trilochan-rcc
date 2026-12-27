"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { updateEstimatorSettingsAction } from "@/features/admin/actions";
import type { EstimatorSettings } from "@/types/database";

export function AdminEstimatorSettingsManager({
  initialSettings,
}: {
  initialSettings: EstimatorSettings;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    default_panel_width_ft:
      initialSettings.default_panel_width_ft !== null
        ? String(initialSettings.default_panel_width_ft)
        : "",
    default_panel_height_ft:
      initialSettings.default_panel_height_ft !== null
        ? String(initialSettings.default_panel_height_ft)
        : "",
    rate_per_section_inr:
      initialSettings.rate_per_section_inr !== null
        ? String(initialSettings.rate_per_section_inr)
        : "",
    rate_label: initialSettings.rate_label ?? "",
    disclaimer_text: initialSettings.disclaimer_text,
    disclaimer_text_mr: initialSettings.disclaimer_text_mr ?? "",
    disclaimer_text_hi: initialSettings.disclaimer_text_hi ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const res = await updateEstimatorSettingsAction({
      default_panel_width_ft:
        form.default_panel_width_ft.trim() === "" ? null : Number(form.default_panel_width_ft),
      default_panel_height_ft:
        form.default_panel_height_ft.trim() === "" ? null : Number(form.default_panel_height_ft),
      rate_per_section_inr:
        form.rate_per_section_inr.trim() === "" ? null : Number(form.rate_per_section_inr),
      rate_label: form.rate_label || null,
      disclaimer_text: form.disclaimer_text,
      disclaimer_text_mr: form.disclaimer_text_mr || null,
      disclaimer_text_hi: form.disclaimer_text_hi || null,
    });
    setSaving(false);
    if (!res.ok) {
      setMessage({ type: "err", text: res.error || "Could not save settings." });
      return;
    }
    setMessage({ type: "ok", text: "Estimator settings updated." });
    router.refresh();
  }

  const inputClass =
    "min-h-11 w-full rounded-sm border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm";

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">
          Estimator Settings
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Optional verified panel sizes and indicative material rates. Leave
          blank to keep estimates as &ldquo;Request a Quote&rdquo;.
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

      <div className="space-y-4 rounded-sm border border-border bg-surface p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="est-def-w" className="mb-1 block text-xs font-semibold text-ink-secondary">
              Default Panel Width (feet, optional)
            </label>
            <input
              id="est-def-w"
              type="number"
              step="0.1"
              min="0.5"
              value={form.default_panel_width_ft}
              onChange={(e) => setForm((f) => ({ ...f, default_panel_width_ft: e.target.value }))}
              placeholder="Leave blank if unverified"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="est-def-h" className="mb-1 block text-xs font-semibold text-ink-secondary">
              Default Panel Height (feet, optional)
            </label>
            <input
              id="est-def-h"
              type="number"
              step="0.1"
              min="1"
              value={form.default_panel_height_ft}
              onChange={(e) => setForm((f) => ({ ...f, default_panel_height_ft: e.target.value }))}
              placeholder="Leave blank if unverified"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="est-def-rate" className="mb-1 block text-xs font-semibold text-ink-secondary">
              Indicative Rate per Section (INR, optional)
            </label>
            <input
              id="est-def-rate"
              type="number"
              step="1"
              min="0"
              value={form.rate_per_section_inr}
              onChange={(e) => setForm((f) => ({ ...f, rate_per_section_inr: e.target.value }))}
              placeholder="Leave blank to show Request a Quote"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="est-rate-label" className="mb-1 block text-xs font-semibold text-ink-secondary">
              Rate Label (optional)
            </label>
            <input
              id="est-rate-label"
              type="text"
              value={form.rate_label}
              onChange={(e) => setForm((f) => ({ ...f, rate_label: e.target.value }))}
              placeholder="e.g., Material only, excl. transport"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="est-disc-en" className="mb-1 block text-xs font-semibold text-ink-secondary">
            Disclaimer (English) *
          </label>
          <textarea
            id="est-disc-en"
            rows={3}
            required
            value={form.disclaimer_text}
            onChange={(e) => setForm((f) => ({ ...f, disclaimer_text: e.target.value }))}
            className="w-full rounded-sm border border-border-strong bg-canvas px-3 py-2 text-base text-ink sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="est-disc-mr" className="mb-1 block text-xs font-semibold text-ink-secondary">
            Disclaimer (Marathi)
          </label>
          <textarea
            id="est-disc-mr"
            rows={2}
            value={form.disclaimer_text_mr}
            onChange={(e) => setForm((f) => ({ ...f, disclaimer_text_mr: e.target.value }))}
            className="w-full rounded-sm border border-border-strong bg-canvas px-3 py-2 text-base text-ink sm:text-sm"
          />
        </div>
        <div>
          <label htmlFor="est-disc-hi" className="mb-1 block text-xs font-semibold text-ink-secondary">
            Disclaimer (Hindi)
          </label>
          <textarea
            id="est-disc-hi"
            rows={2}
            value={form.disclaimer_text_hi}
            onChange={(e) => setForm((f) => ({ ...f, disclaimer_text_hi: e.target.value }))}
            className="w-full rounded-sm border border-border-strong bg-canvas px-3 py-2 text-base text-ink sm:text-sm"
          />
        </div>

        <Button type="submit" disabled={saving} size="lg" className="min-h-12 font-sans text-sm tracking-normal normal-case">
          <Save className="h-4 w-4" aria-hidden="true" />
          {saving ? "Saving…" : "Save Estimator Settings"}
        </Button>
      </div>
    </form>
  );
}
