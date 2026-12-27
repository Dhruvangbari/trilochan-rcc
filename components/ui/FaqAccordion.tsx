"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function FaqAccordion({
  faqs,
}: {
  faqs: ReadonlyArray<{ readonly q: string; readonly a: string }>;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-border border border-border bg-surface">
      {faqs.map((item, index) => {
        const open = openIndex === index;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpenIndex(open ? null : index)}
              aria-expanded={open}
              className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-ink transition-colors hover:bg-canvas sm:text-base"
            >
              <span>{item.q}</span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "h-5 w-5 shrink-0 text-accent-accessible transition-transform duration-200",
                  open && "rotate-180"
                )}
              />
            </button>
            {open ? (
              <div className="border-t border-border bg-canvas px-5 py-4 text-sm leading-6 text-ink-secondary">
                {item.a}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
