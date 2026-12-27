"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Compass, RotateCcw } from "lucide-react";
import { SafeImage } from "@/components/ui/SafeImage";
import { buttonClasses } from "@/components/ui/Button";
import type { Product } from "@/types/database";

type Goal =
  | "wall"
  | "garden"
  | "seating"
  | "chamber"
  | "other"
  | null;

type SubChoice = string | null;

const GOAL_OPTIONS: Array<{ id: Exclude<Goal, null>; label: string; desc: string }> = [
  { id: "wall", label: "Compound Wall", desc: "Boundary panels and posts for a plot or site" },
  { id: "garden", label: "Garden Decoration", desc: "Cement pots, pedestal urns, bowls, or troughs" },
  { id: "seating", label: "Outdoor Seating", desc: "Precast RCC benches for parks & societies" },
  { id: "chamber", label: "Chamber Cover", desc: "Square, rectangular, or textured drain covers" },
  { id: "other", label: "Other Cement Products", desc: "Cement jali blocks or drain slabs" },
];

const FOLLOW_UPS: Record<Exclude<Goal, null>, { question: string; options: Array<{ id: string; label: string; matchSlugs: string[] }> }> = {
  wall: {
    question: "Which style do you prefer?",
    options: [
      { id: "decorative", label: "Decorative pattern", matchSlugs: ["decorative-floral-woven-rcc-compound-wall"] },
      { id: "plain", label: "Simple plain panels", matchSlugs: ["plain-horizontal-precast-rcc-compound-wall"] },
      { id: "both", label: "Show all wall options", matchSlugs: ["decorative-floral-woven-rcc-compound-wall", "plain-horizontal-precast-rcc-compound-wall"] },
    ],
  },
  garden: {
    question: "Where will you place them?",
    options: [
      { id: "pots", label: "Home / balcony flower pots", matchSlugs: ["spiral-and-fluted-red-cement-pots", "round-ribbed-cement-pot-red"] },
      { id: "entrance", label: "Entrance / pillar planters", matchSlugs: ["scalloped-fluted-pedestal-urn-planter", "fluted-chalice-pedestal-planters"] },
      { id: "borders", label: "Border, courtyard, or walkway", matchSlugs: ["rectangular-cement-trough-planter", "square-tapered-cement-planter", "wide-shallow-cement-bowl-planter"] },
    ],
  },
  seating: {
    question: "Who is the seating for?",
    options: [
      { id: "society", label: "Housing society / garden / school", matchSlugs: ["slatted-precast-rcc-garden-bench"] },
      { id: "bulk", label: "Multiple benches (Bulk enquiry)", matchSlugs: ["slatted-precast-rcc-garden-bench"] },
    ],
  },
  chamber: {
    question: "Which cover type do you need to check?",
    options: [
      { id: "diamond", label: "Square or rectangular chamber covers", matchSlugs: ["precast-rcc-chamber-covers-diamond-motif"] },
      { id: "drain", label: "Narrow drain or perforated slabs", matchSlugs: ["precast-rcc-drain-and-trench-slabs"] },
    ],
  },
  other: {
    question: "What are you looking for?",
    options: [
      { id: "jali", label: "Cement jali for ventilation", matchSlugs: ["geometric-x-pattern-cement-jali-panel"] },
      { id: "slabs", label: "Drain / trench precast slabs", matchSlugs: ["precast-rcc-drain-and-trench-slabs"] },
    ],
  },
};

/**
 * Lightweight rule-based guided product assistant.
 * Uses zero paid AI APIs and recommends ONLY real catalogue products.
 */
export function ProductAssistant({ products }: { products: Product[] }) {
  const [goal, setGoal] = useState<Goal>(null);
  const [sub, setSub] = useState<SubChoice>(null);

  const recommended = useMemo(() => {
    if (!goal || !sub) return [];
    const choice = FOLLOW_UPS[goal].options.find((o) => o.id === sub);
    if (!choice) return [];
    return products.filter((p) => choice.matchSlugs.includes(p.slug));
  }, [goal, sub, products]);

  const reset = () => {
    setGoal(null);
    setSub(null);
  };

  return (
    <div className="border border-border bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-accent-soft text-accent-accessible">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              Product Helper
            </h2>
            <p className="text-xs text-ink-muted">
              Quick guide to find the right item from our catalogue
            </p>
          </div>
        </div>
        {goal ? (
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-10 items-center gap-1.5 border border-border-strong px-3 text-xs font-medium text-ink hover:border-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Start Over
          </button>
        ) : null}
      </div>

      {!goal ? (
        <div className="mt-5">
          <p className="mb-3 text-sm font-semibold text-ink">
            What are you looking for?
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            {GOAL_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setGoal(opt.id)}
                className="flex min-h-14 flex-col items-start justify-center border border-border-strong bg-canvas px-4 py-3 text-left transition-colors hover:border-accent-accessible hover:bg-accent-soft/50"
              >
                <span className="text-sm font-semibold text-ink">{opt.label}</span>
                <span className="mt-0.5 text-xs text-ink-muted">{opt.desc}</span>
              </button>
            ))}
          </div>
        </div>
      ) : !sub ? (
        <div className="mt-5">
          <button
            type="button"
            onClick={() => setGoal(null)}
            className="mb-3 inline-flex min-h-9 items-center gap-1 text-xs text-ink-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back
          </button>
          <p className="mb-3 text-sm font-semibold text-ink">
            {FOLLOW_UPS[goal].question}
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {FOLLOW_UPS[goal].options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSub(opt.id)}
                className="flex min-h-12 items-center justify-between border border-border-strong bg-canvas px-4 py-3 text-left text-sm font-medium text-ink transition-colors hover:border-accent-accessible hover:bg-accent-soft/50"
              >
                <span>{opt.label}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-accent-accessible" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-5">
          <p className="mb-4 text-sm font-semibold text-ink">
            Matching products from our catalogue ({recommended.length}):
          </p>
          {recommended.length === 0 ? (
            <p className="text-sm text-ink-muted">
              No direct match found right now. Please browse all products or contact us.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {recommended.map((p) => {
                const img = p.images.find((i) => i.is_primary) ?? p.images[0];
                return (
                  <Link
                    key={p.id}
                    href={`/products/${p.slug}`}
                    className="flex items-center gap-3 border border-border bg-canvas p-3 transition-colors hover:border-ink"
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-surface-muted">
                      <SafeImage
                        src={img?.url ?? ""}
                        alt={p.name}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {p.name}
                      </p>
                      <p className="mt-0.5 text-xs text-accent-accessible">
                        View details →
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {goal === "wall" ? (
            <Link
              href="/estimator"
              className={buttonClasses({
                variant: "outline",
                size: "sm",
                className: "mt-4 min-h-11",
              })}
            >
              Open Wall Requirement Estimator →
            </Link>
          ) : null}
          {sub === "bulk" ? (
            <Link
              href="/bulk-order"
              className={buttonClasses({
                variant: "outline",
                size: "sm",
                className: "mt-4 min-h-11",
              })}
            >
              Go to Bulk Order Form →
            </Link>
          ) : null}
        </div>
      )}
    </div>
  );
}
