"use client";

import Link from "next/link";
import { useId, useMemo, useState, type FormEvent } from "react";
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  MessageCircle,
  Printer,
  Save,
} from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/Button";
import { buildEstimatorMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { useLanguage } from "@/hooks/useLanguage";
import { pickLocalized } from "@/lib/utils/format";
import type { EstimatorSettings } from "@/types/database";

const FT_PER_METRE = 3.28084;

export function WallEstimator({
  settings,
  whatsappNumber,
  panelOptions = [],
}: {
  settings: EstimatorSettings;
  whatsappNumber: string;
  panelOptions?: string[];
}) {
  const { locale } = useLanguage();
  const uid = useId();
  const [unit, setUnit] = useState<"feet" | "metres">("feet");
  const [boundaryLength, setBoundaryLength] = useState("100");
  const [gateLength, setGateLength] = useState("10");
  const [wallHeight, setWallHeight] = useState(
    settings.default_panel_height_ft ? `${settings.default_panel_height_ft} ft` : "6 ft (to confirm)"
  );
  const [panelType, setPanelType] = useState(panelOptions[0] ?? "Confirm during site visit");
  const [panelWidthInput, setPanelWidthInput] = useState(
    settings.default_panel_width_ft ? String(settings.default_panel_width_ft) : ""
  );
  const [installation, setInstallation] = useState("Supply only (confirm transport)");
  const [location, setLocation] = useState("");
  const [tracked, setTracked] = useState(false);

  // Save Estimate as Enquiry state
  const [saveOpen, setSaveOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedRef, setSavedRef] = useState<string | null>(null);

  const calc = useMemo(() => {
    const total = Math.max(0, Number(boundaryLength) || 0);
    const gate = Math.max(0, Number(gateLength) || 0);
    const net = Math.max(0, total - gate);
    const netFeet = unit === "metres" ? net * FT_PER_METRE : net;

    const enteredWidth = Number(panelWidthInput);
    const validWidthFt =
      panelWidthInput.trim() !== "" && !Number.isNaN(enteredWidth) && enteredWidth > 0
        ? unit === "metres"
          ? enteredWidth * FT_PER_METRE
          : enteredWidth
        : settings.default_panel_width_ft;

    const estimatedSections =
      validWidthFt && validWidthFt > 0 && netFeet > 0
        ? Math.ceil(netFeet / validWidthFt)
        : null;

    const estimatedPillars = estimatedSections !== null ? estimatedSections + 1 : null;

    const indicativeCost =
      estimatedSections !== null &&
      settings.rate_per_section_inr !== null &&
      settings.rate_per_section_inr > 0
        ? estimatedSections * settings.rate_per_section_inr
        : null;

    return {
      total,
      gate,
      net,
      netFeet,
      usedWidthFt: validWidthFt,
      estimatedSections,
      estimatedPillars,
      indicativeCost,
    };
  }, [boundaryLength, gateLength, unit, panelWidthInput, settings]);

  const disclaimer = pickLocalized(
    locale,
    settings.disclaimer_text,
    settings.disclaimer_text_mr,
    settings.disclaimer_text_hi
  );

  const waHref = buildWhatsAppUrl(
    buildEstimatorMessage({
      boundaryLength: calc.total,
      unit,
      gateLength: calc.gate,
      netLength: calc.net,
      wallHeight,
      panelType,
      panelWidthLabel: calc.usedWidthFt
        ? `${panelWidthInput || settings.default_panel_width_ft} ${unit}`
        : "Not entered (confirm during site visit)",
      estimatedSections: calc.estimatedSections,
      estimatedPillars: calc.estimatedPillars,
      installation,
      referenceCode: savedRef,
      location,
    }),
    whatsappNumber
  );

  const handleTrack = () => {
    if (tracked) return;
    setTracked(true);
    try {
      void fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event_type: "estimator_use", path: "/estimator" }),
      });
    } catch {
      // Ignore
    }
  };

  const handleSaveEstimate = async (e: FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setSaving(true);
    try {
      const summary = [
        `Boundary: ${calc.total} ${unit}, Gate deducted: ${calc.gate} ${unit}, Net: ${calc.net.toFixed(1)} ${unit}.`,
        `Wall height: ${wallHeight}. Panel type: ${panelType}.`,
        calc.estimatedSections !== null
          ? `Preliminary sections: ~${calc.estimatedSections}, Preliminary pillars: ~${calc.estimatedPillars}.`
          : "Panel width not entered — confirm on site visit.",
        `Installation: ${installation}.`,
        calc.indicativeCost !== null
          ? `Indicative material cost (configured rate): ₹${Math.round(calc.indicativeCost).toLocaleString("en-IN")}.`
          : "",
      ]
        .filter(Boolean)
        .join(" ");

      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiry_type: "estimator",
          full_name: customerName,
          mobile: customerPhone,
          product_name: `RCC Compound Wall Estimate (${panelType})`,
          quantity:
            calc.estimatedSections !== null
              ? `~${calc.estimatedSections} sections / ~${calc.estimatedPillars} pillars`
              : `${calc.net.toFixed(1)} ${unit}`,
          project_location: location,
          delivery_preference: installation,
          message: summary,
          source_page: "/estimator",
          website: "",
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        reference_code?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setSaveError(json.error || "Could not save estimate. Please try again.");
      } else {
        setSavedRef(json.reference_code ?? "SAVED");
        setSaveOpen(false);
      }
    } catch {
      setSaveError("Could not save estimate right now.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 rounded-sm border border-border bg-surface p-5 sm:p-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <div className="flex items-center gap-2.5">
          <Calculator className="h-5 w-5 text-accent-accessible" aria-hidden="true" />
          <h3 className="font-display text-xl font-bold text-ink">
            RCC Compound Wall Requirement Estimator
          </h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${uid}-unit`} className="mb-1 block text-xs font-medium text-ink-secondary">
              Measurement Unit
            </label>
            <select
              id={`${uid}-unit`}
              value={unit}
              onChange={(e) => {
                setUnit(e.target.value as "feet" | "metres");
                handleTrack();
              }}
              className="min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            >
              <option value="feet">Feet (ft)</option>
              <option value="metres">Metres (m)</option>
            </select>
          </div>

          <div>
            <label htmlFor={`${uid}-length`} className="mb-1 block text-xs font-medium text-ink-secondary">
              Plot Boundary Length ({unit})
            </label>
            <input
              id={`${uid}-length`}
              type="number"
              min={0}
              step="0.5"
              value={boundaryLength}
              onChange={(e) => {
                setBoundaryLength(e.target.value);
                handleTrack();
              }}
              className="min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor={`${uid}-gate`} className="mb-1 block text-xs font-medium text-ink-secondary">
              Gate Opening Length ({unit})
            </label>
            <input
              id={`${uid}-gate`}
              type="number"
              min={0}
              step="0.5"
              value={gateLength}
              onChange={(e) => setGateLength(e.target.value)}
              className="min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor={`${uid}-height`} className="mb-1 block text-xs font-medium text-ink-secondary">
              Desired Wall Height
            </label>
            <input
              id={`${uid}-height`}
              type="text"
              value={wallHeight}
              onChange={(e) => setWallHeight(e.target.value)}
              placeholder="e.g., 6 ft or 7 ft"
              className="min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor={`${uid}-type`} className="mb-1 block text-xs font-medium text-ink-secondary">
              Product / Panel Type
            </label>
            <select
              id={`${uid}-type`}
              value={panelType}
              onChange={(e) => setPanelType(e.target.value)}
              className="min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            >
              {panelOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
              <option value="Confirm during site visit">Confirm during site visit</option>
            </select>
          </div>

          <div>
            <label htmlFor={`${uid}-panel`} className="mb-1 block text-xs font-medium text-ink-secondary">
              Panel Width ({unit}) — optional
            </label>
            <input
              id={`${uid}-panel`}
              type="number"
              min={0}
              step="0.1"
              value={panelWidthInput}
              onChange={(e) => {
                setPanelWidthInput(e.target.value);
                handleTrack();
              }}
              placeholder={
                settings.default_panel_width_ft
                  ? `Default: ${settings.default_panel_width_ft} ft`
                  : "Enter known width (if known)"
              }
              className="min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            />
          </div>

          <div>
            <label htmlFor={`${uid}-install`} className="mb-1 block text-xs font-medium text-ink-secondary">
              Installation Requirement
            </label>
            <select
              id={`${uid}-install`}
              value={installation}
              onChange={(e) => setInstallation(e.target.value)}
              className="min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            >
              <option value="Supply only (confirm transport)">Supply only (confirm transport)</option>
              <option value="Supply + confirm installation availability">
                Supply + confirm installation availability
              </option>
            </select>
          </div>

          <div>
            <label htmlFor={`${uid}-loc`} className="mb-1 block text-xs font-medium text-ink-secondary">
              Project Location (optional)
            </label>
            <input
              id={`${uid}-loc`}
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Boisar East, Palghar"
              className="min-h-11 w-full border border-border-strong bg-canvas px-3 text-base text-ink sm:text-sm"
            />
          </div>
        </div>
      </div>

      {/* Results Panel */}
      <div className="flex flex-col justify-between rounded-sm border border-border-strong bg-canvas p-5 lg:col-span-5">
        <div>
          <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
            Preliminary Calculation Breakdown
          </p>

          <dl className="mt-4 divide-y divide-border text-sm">
            <div className="flex justify-between gap-2 py-2">
              <dt className="text-ink-secondary">Total boundary length</dt>
              <dd className="font-medium text-ink">
                {calc.total.toFixed(1)} {unit}
              </dd>
            </div>
            <div className="flex justify-between gap-2 py-2">
              <dt className="text-ink-secondary">Net wall length (after gate)</dt>
              <dd className="font-semibold text-ink">
                {calc.net.toFixed(1)} {unit}
              </dd>
            </div>
            <div className="flex justify-between gap-2 py-2">
              <dt className="text-ink-secondary">Preliminary wall sections</dt>
              <dd className="font-semibold text-ink">
                {calc.estimatedSections !== null
                  ? `~${calc.estimatedSections} sections`
                  : "Enter panel width"}
              </dd>
            </div>
            <div className="flex justify-between gap-2 py-2">
              <dt className="text-ink-secondary">Preliminary pillars (approx.)</dt>
              <dd className="font-semibold text-ink">
                {calc.estimatedPillars !== null
                  ? `~${calc.estimatedPillars} pillars`
                  : "Enter panel width"}
              </dd>
            </div>
            {calc.indicativeCost !== null ? (
              <div className="flex justify-between gap-2 py-2">
                <dt className="text-ink-secondary">
                  Indicative cost {settings.rate_label ? `(${settings.rate_label})` : ""}
                </dt>
                <dd className="font-bold text-accent-accessible">
                  ₹{Math.round(calc.indicativeCost).toLocaleString("en-IN")}
                </dd>
              </div>
            ) : (
              <div className="flex justify-between gap-2 py-2">
                <dt className="text-ink-secondary">Estimated price</dt>
                <dd className="font-medium text-ink">Request a Quote</dd>
              </div>
            )}
          </dl>

          <div className="mt-4 flex items-start gap-2 rounded-sm border border-amber-300 bg-status-order-bg p-3 text-xs leading-5 text-status-order-ink">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{disclaimer}</p>
          </div>

          {savedRef ? (
            <div className="mt-4 rounded-sm border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-950">
              <p className="flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                Estimate saved! Reference:{" "}
                <span className="font-mono text-ink">{savedRef}</span>
              </p>
              <Link href="/visit" className="mt-1 inline-block underline">
                Plan a shop visit to discuss this →
              </Link>
            </div>
          ) : null}

          {saveOpen ? (
            <form onSubmit={handleSaveEstimate} className="mt-4 space-y-2.5 border-t border-border pt-4">
              <input
                type="text"
                required
                minLength={2}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your full name *"
                className="min-h-10 w-full border border-border-strong bg-surface px-3 text-base text-ink sm:text-sm"
              />
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Mobile number *"
                className="min-h-10 w-full border border-border-strong bg-surface px-3 text-base text-ink sm:text-sm"
              />
              {saveError ? <p className="text-xs text-red-700">{saveError}</p> : null}
              <div className="flex gap-2">
                <Button
                  type="submit"
                  variant="dark"
                  size="sm"
                  disabled={saving}
                  className="min-h-10 flex-1 font-sans text-xs tracking-normal normal-case"
                >
                  {saving ? "Saving…" : "Submit Estimate"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSaveOpen(false)}
                  className="min-h-10"
                >
                  Cancel
                </Button>
              </div>
            </form>
          ) : null}
        </div>

        <div className="no-print mt-5 space-y-2">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses({
              variant: "primary",
              size: "lg",
              className: "min-h-12 w-full font-sans text-sm tracking-normal normal-case",
            })}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Send Measurements on WhatsApp
          </a>
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSaveOpen((v) => !v)}
              className="min-h-10 w-full font-sans text-xs tracking-normal normal-case"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Save Enquiry
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => window.print()}
              className="min-h-10 w-full font-sans text-xs tracking-normal normal-case"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Print / PDF
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
