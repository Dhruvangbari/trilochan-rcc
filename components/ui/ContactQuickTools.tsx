"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Copy, Share2, UserPlus } from "lucide-react";
import { buttonClasses } from "./Button";
import { useToast } from "@/hooks/useToast";

export function ContactQuickTools({
  phoneDisplay,
  phoneE164,
  shareTitle = "Trilochan RCC — Boisar East, Palghar",
}: {
  phoneDisplay: string;
  phoneE164: string;
  shareTitle?: string;
}) {
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [sharedMsg, setSharedMsg] = useState<string | null>(null);
  const { showToast } = useToast();

  async function handleCopyPhone() {
    try {
      await navigator.clipboard.writeText(phoneDisplay);
      setCopiedPhone(true);
      showToast(`Phone number copied: ${phoneDisplay}`, "success");
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      setCopiedPhone(false);
      showToast("Could not copy number automatically", "error");
    }
  }

  async function handleShareSite() {
    const url = typeof window !== "undefined" ? window.location.origin : "";
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: shareTitle, url });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setSharedMsg("Website link copied!");
      showToast("Website link copied to clipboard", "info");
      setTimeout(() => setSharedMsg(null), 2200);
    } catch {
      setSharedMsg(null);
      showToast("Could not copy link automatically", "error");
    }
  }

  return (
    <div className="flex flex-wrap gap-2.5">
      <button
        type="button"
        onClick={handleCopyPhone}
        className={buttonClasses({
          variant: "outline",
          size: "sm",
          className: "min-h-11 normal-case tracking-normal font-sans text-xs",
        })}
      >
        {copiedPhone ? (
          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        <span>{copiedPhone ? `Copied ${phoneDisplay}` : "Copy Number"}</span>
      </button>

      <a
        href="/api/contact/vcard"
        download="trilochan-rcc.vcf"
        className={buttonClasses({
          variant: "outline",
          size: "sm",
          className: "min-h-11 normal-case tracking-normal font-sans text-xs",
        })}
      >
        <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Save Contact (.vcf)</span>
      </a>

      <button
        type="button"
        onClick={handleShareSite}
        className={buttonClasses({
          variant: "outline",
          size: "sm",
          className: "min-h-11 normal-case tracking-normal font-sans text-xs",
        })}
      >
        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{sharedMsg || "Share Website"}</span>
      </button>

      <Link
        href="/catalogue"
        className={buttonClasses({
          variant: "outline",
          size: "sm",
          className: "min-h-11 normal-case tracking-normal font-sans text-xs",
        })}
      >
        <span>Printable Catalogue</span>
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>

      <span className="sr-only">Phone link: {phoneE164}</span>
    </div>
  );
}
