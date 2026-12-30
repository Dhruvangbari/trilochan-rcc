"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteCampaignAction, saveCampaignAction } from "@/features/admin/showroom-actions";
import { ShowroomUploadInput } from "@/features/admin/ShowroomUploadInput";
import type { Campaign, CampaignTheme } from "@/types/database";

const EMPTY = {
  name: "",
  theme: "none" as CampaignTheme,
  banner_text: "",
  offer_details: "",
  accent_hex: "#C64B2B",
  image_url: "",
  start_date: new Date().toISOString().slice(0, 10),
  end_date: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
  is_enabled: true,
  sort_order: 0,
};

export function CampaignsManager({ initial }: { initial: Campaign[] }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    const res = await saveCampaignAction(form);
    setSaving(false);
    if (!res.ok) {
      setStatus(res.error || "Could not save campaign.");
      return;
    }
    setForm(EMPTY);
    setStatus("Campaign saved.");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this campaign?")) return;
    await deleteCampaignAction(id);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-4 rounded-sm border border-border bg-surface p-5"
      >
        <h2 className="font-display text-base font-bold text-ink">
          Add Verified Campaign or Festival Theme
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            required
            placeholder="Campaign name (e.g. Diwali Planter Display)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          />
          <select
            value={form.theme}
            onChange={(e) => setForm({ ...form, theme: e.target.value as CampaignTheme })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm"
          >
            <option value="none">Default Dark Theme</option>
            <option value="diwali">Diwali</option>
            <option value="ganesh">Ganesh Utsav</option>
            <option value="gudi_padwa">Gudi Padwa</option>
            <option value="new_year">New Year</option>
          </select>
          <input
            required
            placeholder="Banner text shown on homepage"
            value={form.banner_text}
            onChange={(e) => setForm({ ...form, banner_text: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm sm:col-span-2"
          />
          <input
            placeholder="Verified in-store offer details (optional)"
            value={form.offer_details}
            onChange={(e) => setForm({ ...form, offer_details: e.target.value })}
            className="min-h-10 rounded-sm border border-border-strong bg-canvas px-3 text-sm sm:col-span-2"
          />
          <label className="text-xs font-semibold text-ink-secondary">
            Start Date
            <input
              type="date"
              required
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              className="mt-1 min-h-10 w-full rounded-sm border border-border-strong bg-canvas px-3 text-sm font-normal"
            />
          </label>
          <label className="text-xs font-semibold text-ink-secondary">
            End Date (auto-hides after)
            <input
              type="date"
              required
              value={form.end_date}
              onChange={(e) => setForm({ ...form, end_date: e.target.value })}
              className="mt-1 min-h-10 w-full rounded-sm border border-border-strong bg-canvas px-3 text-sm font-normal"
            />
          </label>
        </div>
        <ShowroomUploadInput
          label="Optional Banner Image"
          value={form.image_url}
          onChange={(url) => setForm({ ...form, image_url: url })}
        />
        <label className="inline-flex items-center gap-2 text-xs font-medium text-ink">
          <input
            type="checkbox"
            checked={form.is_enabled}
            onChange={(e) => setForm({ ...form, is_enabled: e.target.checked })}
          />
          Enabled (only visible between start &amp; end dates)
        </label>
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="min-h-10 rounded-sm bg-accent-accessible px-4 text-sm font-semibold text-white"
          >
            {saving ? "Saving…" : "Save Campaign"}
          </button>
          {status ? <span className="text-xs text-ink-secondary">{status}</span> : null}
        </div>
      </form>

      <div className="space-y-3">
        {initial.map((c) => (
          <div
            key={c.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-border bg-surface p-4 text-sm"
          >
            <div>
              <p className="font-bold text-ink">{c.name}</p>
              <p className="text-xs text-ink-secondary">
                {c.banner_text} · {c.start_date} → {c.end_date} ·{" "}
                <strong className={c.is_enabled ? "text-emerald-700" : "text-ink-muted"}>
                  {c.is_enabled ? "Enabled" : "Disabled"}
                </strong>
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleDelete(c.id)}
              aria-label="Delete campaign"
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-red-200 text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
