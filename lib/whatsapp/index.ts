import { siteConfig } from "@/config/site";

export interface BulkEnquiryItem {
  productName: string;
  variantLabel?: string | null;
  quantity: string;
  notes?: string | null;
}

export function normalizeWhatsAppNumber(raw?: string | null): string {
  const digits = (raw ?? siteConfig.whatsappNumber).replace(/\D/g, "");
  return digits.length >= 10 ? digits : siteConfig.whatsappNumber;
}

export function buildProductEnquiryMessage(options: {
  productName: string;
  variantLabel?: string | null;
  quantity?: string | null;
  productUrl?: string | null;
}): string {
  const lines = [
    "Hello Trilochan RCC,",
    "",
    `I am interested in ${options.productName}.`,
  ];

  if (options.variantLabel?.trim()) {
    lines.push(`Option / Finish: ${options.variantLabel.trim()}`);
  }
  if (options.quantity?.trim()) {
    lines.push(`Required quantity: ${options.quantity.trim()}`);
  }
  if (options.productUrl?.trim()) {
    lines.push(`Link: ${options.productUrl.trim()}`);
  }

  lines.push("", "Please share price, availability and next steps.");
  return lines.join("\n");
}

export function buildBulkEnquiryMessage(
  items: BulkEnquiryItem[],
  note?: string | null,
  referenceCode?: string | null
): string {
  const lines = [
    "Hello Trilochan RCC,",
    "",
    referenceCode?.trim()
      ? `Quotation request reference: ${referenceCode.trim()}`
      : null,
    "Please share a quotation for the following products:",
    "",
  ].filter((l): l is string => l !== null);

  items.forEach((item, index) => {
    const variant = item.variantLabel?.trim() ? ` (${item.variantLabel.trim()})` : "";
    const qty = item.quantity?.trim() || "To be confirmed";
    const itemNote = item.notes?.trim() ? ` | Note: ${item.notes.trim()}` : "";
    lines.push(`${index + 1}. ${item.productName}${variant} — Qty: ${qty}${itemNote}`);
  });

  if (note?.trim()) {
    lines.push("", `Project / Delivery note: ${note.trim()}`);
  }

  lines.push("", "Please share pricing, availability and confirmation details.");
  return lines.join("\n");
}

export function buildEstimatorMessage(options: {
  boundaryLength: number;
  unit: "feet" | "metres";
  gateLength: number;
  netLength: number;
  wallHeight: string;
  panelType?: string;
  panelWidthLabel: string;
  estimatedSections: number | null;
  estimatedPillars?: number | null;
  installation?: string;
  referenceCode?: string | null;
  location?: string;
}): string {
  const lines = [
    "Hello Trilochan RCC,",
    "",
    options.referenceCode?.trim()
      ? `Estimate Reference: ${options.referenceCode.trim()}`
      : null,
    "I used the RCC Compound Wall Estimator and would like a site quote:",
    `- Total boundary length: ${options.boundaryLength} ${options.unit}`,
    `- Gate opening deducted: ${options.gateLength} ${options.unit}`,
    `- Net wall length: ${options.netLength.toFixed(1)} ${options.unit}`,
    `- Required wall height: ${options.wallHeight || "To be discussed"}`,
    options.panelType?.trim() ? `- Selected panel type: ${options.panelType.trim()}` : null,
    `- Panel width entered: ${options.panelWidthLabel}`,
  ].filter((l): l is string => l !== null);

  if (options.estimatedSections !== null) {
    lines.push(`- Preliminary sections: ~${options.estimatedSections}`);
  }
  if (options.estimatedPillars !== undefined && options.estimatedPillars !== null) {
    lines.push(`- Preliminary pillars: ~${options.estimatedPillars}`);
  }
  if (options.installation?.trim()) {
    lines.push(`- Installation preference: ${options.installation.trim()}`);
  }
  if (options.location?.trim()) {
    lines.push(`- Project location: ${options.location.trim()}`);
  }

  lines.push(
    "",
    "Note: I understand actual quantities and pricing require a site assessment. Please guide me further."
  );
  return lines.join("\n");
}

export function buildGeneralEnquiryMessage(topic?: string | null): string {
  const lines = ["Hello Trilochan RCC,"];
  if (topic?.trim()) {
    lines.push("", `I would like to ask about ${topic.trim()}.`);
  } else {
    lines.push("", "I would like to enquire about your cement and RCC products.");
  }
  lines.push("", "Please share quotation and availability details.");
  return lines.join("\n");
}

export function buildWhatsAppUrl(
  message: string,
  whatsappNumber?: string | null
): string {
  const phone = normalizeWhatsAppNumber(whatsappNumber);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
