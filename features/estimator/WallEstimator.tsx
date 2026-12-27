"use client";

import { useId, useMemo, useState } from "react";
import { AlertCircle, Calculator, MessageCircle } from "lucide-react";
import { buttonClasses } from "@/components/ui/Button";
import { buildEstimatorMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { useLanguage } from "@/hooks/useLanguage";
import { pickLocalized } from "@/lib/utils/format";
import type { EstimatorSettings } from "@/types/database";

const FT_PER_METRE = 3.28084;

export function WallEstimator({
  settings,
  whatsappNumber,
}: {
  settings: EstimatorSettings;
  whatsappNumber: string;
}) {
  const { locale } = useLanguage();
  const uid = useId();
  const [unit, setUnit] = useState<"feet" | "metres">("feet");
  const [boundaryLength, setBoundaryLength] = useState("100");
  const [gateLength, setGateLength] = useState("10");
  const [wallHeight, setWallHeight] = useState(
    settings.default_panel_height_ft ? `${settings.default_panel_height_ft} ft` : "6 ft (to confirm)"
  );
  const [panelWidthInput, setPanelWidthInput] = useState(
    settings.default_panel_width_ft ? String(settings.default_panel_width_ft) : ""
  );
  const [location, setLocation] = useState("");
  const [tracked, setTracked] = useState(false);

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
      panelWidthLabel: calc.usedWidthFt
        ? `${panelWidthInput || settings.default_panel_width_ft} ${unit}`
        : "Not entered (confirm during site visit)",
      estimatedSections: calc.estimatedSections,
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

  return (
    <div className="grid gap-6 border border-border bg-surface p-5 sm:p-8 lg:grid-cols-12">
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
              Total Boundary Length ({unit})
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
              Required Wall Height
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
      <div className="flex flex-col justify-between border border-border-strong bg-canvas p-5 lg:col-span-5">
        <div>
          <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
            Rough Estimate Summary
          </p>

          <dl className="mt-4 divide-y divide-border text-sm">
            <div className="flex justify-between py-2.5">
              <dt className="text-ink-secondary">Net wall length</dt>
              <dd className="font-semibold text-ink">
                {calc.net.toFixed(1)} {unit}
              </dd>
            </div>
            <div className="flex justify-between py-2.5">
              <dt className="text-ink-secondary">Approx. wall sections</dt>
              <dd className="font-semibold text-ink">
                {calc.estimatedSections !== null
                  ? `~${calc.estimatedSections} sections`
                  : "Enter panel width"}
              </dd>
            </div>
            {calc.indicativeCost !== null ? (
              <div className="flex justify-between py-2.5">
                <dt className="text-ink-secondary">
                  Indicative material cost {settings.rate_label ? `(${settings.rate_label})` : ""}
                </dt>
                <dd className="font-bold text-accent-accessible">
                  ₹{Math.round(calc.indicativeCost).toLocaleString("en-IN")}
                </dd>
              </div>
            ) : (
              <div className="flex justify-between py-2.5">
                <dt className="text-ink-secondary">Estimated price</dt>
                <dd className="font-medium text-ink">Request a Quote</dd>
              </div>
            )}
          </dl>

          <div className="mt-4 flex items-start gap-2 rounded-sm border border-amber-300 bg-status-order-bg p-3 text-xs leading-5 text-status-order-ink">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{disclaimer}</p>
          </div>
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses({
            variant: "primary",
            size: "lg",
            className: "mt-5 min-h-12 w-full",
          })}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          Send Measurements on WhatsApp
        </a>
      </div>
    </div>
  );
}
