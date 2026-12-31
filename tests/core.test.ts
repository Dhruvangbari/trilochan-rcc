import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { slugify } from "../lib/utils/slugify";
import {
  checkRateLimit,
  detectImageMimeFromBytes,
  resetRateLimitsForTests,
  sanitizeCsvCell,
  sanitizeSafeUrl,
  validateImageUpload,
} from "../lib/security/index";
import {
  buildBulkEnquiryMessage,
  buildEstimatorMessage,
  buildProductEnquiryMessage,
  buildWhatsAppUrl,
  normalizeWhatsAppNumber,
} from "../lib/whatsapp/index";
import { normalizeLocale, getDictionary } from "../locales/index";
import {
  generateReferenceCode,
  getProjectCategoryLabel,
  getTrackingStatusLabel,
  TRACKING_STATUS_ORDER,
} from "../lib/utils/format";
import {
  enquirySchema,
  productSchema,
  projectSchema,
  quotationSchema,
} from "../lib/validation/schemas";
import {
  campaignSchema,
  product3DAssetSchema,
  storySchema,
  visitEnquirySchema,
} from "../lib/validation/showroom-schemas";
import { getShopOpenStatus } from "../lib/utils/shop-hours";
import {
  buildBreadcrumbJsonLd,
  buildLocalBusinessJsonLd,
} from "../lib/seo/json-ld";
import { createInitialDemoDatabase } from "../services/demo-seed";
import { SHOWROOM_ENVIRONMENTS, SHOWROOM_ITEMS } from "../features/showroom/showroom-catalog";
import {
  computeVerifiedScaleFactor,
  convertFromCm,
  formatDimension,
  getDimensionLabel,
} from "../lib/utils/units";

describe("slugify", () => {
  it("converts product names into safe lowercase slugs", () => {
    assert.equal(slugify("Cement Pot — Large #1!"), "cement-pot-large-1");
    assert.equal(slugify("  RCC   Wall Panel  "), "rcc-wall-panel");
  });
});

describe("WhatsApp helpers", () => {
  it("normalizes numbers and properly URL-encodes messages", () => {
    assert.equal(normalizeWhatsAppNumber("+91 95039-20884"), "919503920884");
    const msg = buildProductEnquiryMessage({
      productName: "Fluted Concrete Planter",
      variantLabel: "Large",
    });
    assert.match(msg, /Hello Trilochan RCC,/);
    assert.match(msg, /Fluted Concrete Planter/);
    const url = buildWhatsAppUrl(msg, "+91 9503920884");
    assert.ok(url.startsWith("https://wa.me/919503920884?text="));
    assert.ok(!url.includes("\n"));
  });

  it("builds a combined bulk WhatsApp enquiry message", () => {
    const bulk = buildBulkEnquiryMessage(
      [
        { productName: "Cement Pots", variantLabel: "Spiral", quantity: "25" },
        { productName: "RCC Garden Bench", quantity: "4" },
      ],
      "Delivery to Boisar East"
    );
    assert.match(bulk, /1\. Cement Pots \(Spiral\) — Qty: 25/);
    assert.match(bulk, /2\. RCC Garden Bench — Qty: 4/);
    assert.match(bulk, /Delivery to Boisar East/);
  });

  it("builds a WhatsApp message for the RCC compound wall estimator", () => {
    const est = buildEstimatorMessage({
      boundaryLength: 100,
      unit: "feet",
      gateLength: 10,
      netLength: 90,
      wallHeight: "6 ft",
      panelWidthLabel: "6 feet",
      estimatedSections: 15,
      location: "Boisar East",
    });
    assert.match(est, /Net wall length: 90\.0 feet/);
    assert.match(est, /~15/);
    assert.match(est, /site assessment/i);
  });
});

describe("Security utilities", () => {
  it("blocks dangerous URL schemes and allows safe relative/http(s) URLs", () => {
    assert.equal(sanitizeSafeUrl("javascript:alert(1)"), null);
    assert.equal(sanitizeSafeUrl("data:text/html,<script>"), null);
    assert.equal(sanitizeSafeUrl("//evil.com/x"), null);
    assert.equal(sanitizeSafeUrl("/images/hero.jpg"), "/images/hero.jpg");
    assert.equal(sanitizeSafeUrl("https://example.com/a"), "https://example.com/a");
  });

  it("neutralizes CSV formula injection payloads", () => {
    assert.equal(sanitizeCsvCell("=SUM(A1:A2)"), `"'=SUM(A1:A2)"`);
    assert.equal(sanitizeCsvCell("+123"), `"'+123"`);
    assert.equal(sanitizeCsvCell(`He said "hi"`), `"He said ""hi"""`);
  });

  it("validates image magic bytes and rejects spoofed MIME types", () => {
    const pngBytes = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
    ]);
    assert.equal(detectImageMimeFromBytes(pngBytes), "image/png");
    const ok = validateImageUpload({
      size: 2048,
      declaredMime: "image/png",
      headerBytes: pngBytes,
    });
    assert.equal(ok.ok, true);

    const spoofed = validateImageUpload({
      size: 2048,
      declaredMime: "image/jpeg",
      headerBytes: pngBytes,
    });
    assert.equal(spoofed.ok, false);
  });

  it("enforces sliding-window rate limits", () => {
    resetRateLimitsForTests();
    assert.equal(
      checkRateLimit("test-ip", { maxRequests: 2, windowMs: 10000 }).allowed,
      true
    );
    assert.equal(
      checkRateLimit("test-ip", { maxRequests: 2, windowMs: 10000 }).allowed,
      true
    );
    const blocked = checkRateLimit("test-ip", {
      maxRequests: 2,
      windowMs: 10000,
    });
    assert.equal(blocked.allowed, false);
    assert.ok(blocked.retryAfterSeconds >= 1);
  });
});

describe("Validation schemas", () => {
  it("accepts valid enquiries and rejects bad phone numbers or honeypots", () => {
    const good = enquirySchema.safeParse({
      full_name: "Test Buyer",
      mobile: "+91 9503920884",
      email: "",
      product_name: "Cement Planters",
      quantity: "10",
      message: "Looking for delivery in Boisar East.",
      website: "",
    });
    assert.equal(good.success, true);

    const badPhone = enquirySchema.safeParse({
      full_name: "Test Buyer",
      mobile: "123",
      product_name: "Cement Planters",
      message: "Looking for delivery.",
    });
    assert.equal(badPhone.success, false);

    const bot = enquirySchema.safeParse({
      full_name: "Bot",
      mobile: "+91 9503920884",
      product_name: "Spam",
      message: "Spam message here",
      website: "https://spam.example",
    });
    assert.equal(bot.success, false);
  });

  it("validates product slugs strictly", () => {
    const valid = productSchema.safeParse({
      name: "Test Item",
      slug: "test-item",
      availability: "in_stock",
    });
    assert.equal(valid.success, true);

    const invalid = productSchema.safeParse({
      name: "Test Item",
      slug: "Invalid Slug!",
      availability: "in_stock",
    });
    assert.equal(invalid.success, false);
  });
});

describe("Multilingual dictionaries", () => {
  it("resolves English, Marathi, and Hindi dictionaries cleanly", () => {
    assert.equal(normalizeLocale("mr"), "mr");
    assert.equal(normalizeLocale("hi"), "hi");
    assert.equal(normalizeLocale("unknown"), "en");
    assert.ok(getDictionary("mr").nav.products.length > 0);
    assert.ok(getDictionary("hi").nav.products.length > 0);
    assert.ok(getDictionary("en").nav.products.length > 0);
  });
});

describe("SEO structured data (JSON-LD)", () => {
  it("outputs verified LocalBusiness JSON-LD with no fake ratings or coordinates", () => {
    const db = createInitialDemoDatabase();
    const jsonLd = buildLocalBusinessJsonLd(db.site_settings) as Record<string, unknown>;
    assert.equal(jsonLd["@type"], "LocalBusiness");
    assert.equal(jsonLd["name"], "Trilochan RCC");
    assert.equal(jsonLd["telephone"], "+919503920884");
    assert.equal("aggregateRating" in jsonLd, false);
    assert.equal("review" in jsonLd, false);
    assert.equal("geo" in jsonLd, false);
  });

  it("outputs valid BreadcrumbList items", () => {
    const crumbs = buildBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Products", path: "/products" },
    ]);
    assert.equal(crumbs["@type"], "BreadcrumbList");
    assert.equal(crumbs.itemListElement.length, 2);
    assert.equal(crumbs.itemListElement[0].position, 1);
  });
});

describe("Upgrade helpers & validation", () => {
  it("generates properly formatted tracking & quotation reference codes", () => {
    const ref = generateReferenceCode("TRCC");
    assert.match(ref, /^TRCC-\d{4}-[A-Z0-9]{4}$/);
    const qtn = generateReferenceCode("QTN");
    assert.match(qtn, /^QTN-\d{4}-[A-Z0-9]{4}$/);
  });

  it("exposes all 8 ordered tracking statuses with readable labels", () => {
    assert.equal(TRACKING_STATUS_ORDER.length, 8);
    assert.equal(getTrackingStatusLabel("enquiry_received"), "Enquiry Received");
    assert.equal(getTrackingStatusLabel("completed"), "Completed");
  });

  it("validates projects, quotations, and showroom schemas strictly", () => {
    assert.equal(getProjectCategoryLabel("compound_wall"), "Compound Wall");
    assert.equal(
      visitEnquirySchema.safeParse({
        full_name: "Amit Patil",
        mobile: "+91 9503920884",
        preferred_date: "2027-01-15",
        products_to_inspect: "Cement Pots",
      }).success,
      true
    );
    assert.equal(
      visitEnquirySchema.safeParse({
        full_name: "Bot",
        mobile: "+91 9503920884",
        website: "https://spam.example",
      }).success,
      false
    );
    assert.equal(
      campaignSchema.safeParse({
        name: "Diwali Display",
        theme: "diwali",
        banner_text: "Festive planter collection at Boisar East",
        start_date: "2026-10-01",
        end_date: "2026-11-15",
        is_enabled: true,
      }).success,
      true
    );
    assert.equal(
      storySchema.safeParse({
        category: "Cement Pots",
        title: "Fresh red pots batch",
        media_type: "image",
        media_url: "/images/products/cement-pots-spiral-and-fluted-red-set.webp",
      }).success,
      true
    );
    assert.equal(
      product3DAssetSchema.safeParse({
        product_slug: "cement-pot-spiral",
        glb_url: "https://example.com/model.glb",
        height_cm: "45",
        ar_enabled: true,
      }).success,
      true
    );
    assert.equal(getShopOpenStatus(null), null);
    assert.equal(getShopOpenStatus({}), null);
    assert.equal(
      projectSchema.safeParse({
        title: "Sample Wall",
        slug: "sample-wall",
        category: "compound_wall",
        image_url: "/images/products/rcc-compound-wall-horizontal-grey-planks.webp",
      }).success,
      true
    );
    assert.equal(
      quotationSchema.safeParse({
        customer_name: "Test Buyer",
        customer_phone: "9503920884",
        items: [{ product_name: "Cement Pot", quantity: "10" }],
      }).success,
      true
    );
  });

  it("exposes all 13 hyper-realistic 3D configurator models and lossless unit conversions", () => {
    assert.equal(SHOWROOM_ITEMS.length, 13);
    assert.equal(SHOWROOM_ENVIRONMENTS.length, 5);
    for (const item of SHOWROOM_ITEMS) {
      assert.ok(item.realPhotoUrl.startsWith("/images/products/"));
      assert.ok(item.finishes.length >= 2);
      assert.ok(item.applicableDimensions.length >= 2);
    }
    assert.equal(convertFromCm(30.48, "ft"), 1);
    assert.equal(convertFromCm(2.54, "in"), 1);
    assert.equal(convertFromCm(45, "mm"), 450);
    assert.equal(formatDimension(50, "cm"), "50 cm");
    assert.equal(formatDimension(null, "in"), null);
    assert.equal(getDimensionLabel("height_cm", "mr"), "एकूण उंची");
    assert.equal(computeVerifiedScaleFactor(null, 0.56), 1);
    assert.ok(Math.abs(computeVerifiedScaleFactor(112, 0.56) - 2) < 0.01);
  });
});
