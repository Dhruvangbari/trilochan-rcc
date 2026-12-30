export type ShowroomModelKind =
  | "pot"
  | "pedestal"
  | "rectangular"
  | "bench"
  | "wall"
  | "chamber"
  | "jali";

export type ShowroomEnvironment =
  | "studio"
  | "garden"
  | "residential"
  | "industrial";

export interface ShowroomFinish {
  id: string;
  label: string;
  hex: string;
  trimHex?: string;
}

export interface ShowroomItem {
  id: ShowroomModelKind;
  categoryName: string;
  title: string;
  subtitle: string;
  productSlug: string;
  realPhotoUrl: string;
  realPhotoAlt: string;
  finishes: ShowroomFinish[];
  note: string;
}

export const SHOWROOM_ENVIRONMENTS: Array<{
  id: ShowroomEnvironment;
  label: string;
  bg: string;
  floorColor: string;
  keyLightColor: string;
  keyIntensity: number;
  ambientIntensity: number;
}> = [
  {
    id: "studio",
    label: "Concrete Studio",
    bg: "#EAE7E1",
    floorColor: "#DBD7CE",
    keyLightColor: "#FFF8F0",
    keyIntensity: 2.1,
    ambientIntensity: 0.75,
  },
  {
    id: "garden",
    label: "Garden (Illustrative)",
    bg: "#DDE8D8",
    floorColor: "#7E946C",
    keyLightColor: "#FFFBE8",
    keyIntensity: 2.3,
    ambientIntensity: 0.85,
  },
  {
    id: "residential",
    label: "Entrance (Illustrative)",
    bg: "#E9DFD4",
    floorColor: "#BFB5A8",
    keyLightColor: "#FFE8CF",
    keyIntensity: 2.2,
    ambientIntensity: 0.7,
  },
  {
    id: "industrial",
    label: "Industrial (Illustrative)",
    bg: "#D7DBDF",
    floorColor: "#8A9096",
    keyLightColor: "#F2F7FF",
    keyIntensity: 2.0,
    ambientIntensity: 0.75,
  },
];

export const SHOWROOM_ITEMS: ShowroomItem[] = [
  {
    id: "pot",
    categoryName: "Cement Pots",
    title: "Spiral & Fluted Cement Pot",
    subtitle: "Approximate 3D preview inspired by our yard photos.",
    productSlug: "spiral-and-fluted-red-cement-pots",
    realPhotoUrl: "/images/products/cement-pots-spiral-and-fluted-red-set.webp",
    realPhotoAlt: "Four terracotta-red spiral and fluted cement pots",
    finishes: [
      { id: "terracotta", label: "Terracotta Red", hex: "#B54832" },
      { id: "grey", label: "Natural Concrete Grey", hex: "#9A9D9E" },
      { id: "white", label: "Unpainted Off-White", hex: "#DCD9D2" },
    ],
    note: "Actual pot shapes, ribs, sizes, and paint tones are best seen in person at our Boisar East shop.",
  },
  {
    id: "pedestal",
    categoryName: "Decorative Pedestal Planters",
    title: "Pedestal Urn Planter",
    subtitle: "Approximate 3D preview with rim accent finish options.",
    productSlug: "scalloped-fluted-pedestal-urn-planter",
    realPhotoUrl:
      "/images/products/decorative-pedestal-urn-planter-red-yellow-closeup.webp",
    realPhotoAlt: "Red and yellow scalloped-rim fluted pedestal urn planter",
    finishes: [
      { id: "red-yellow", label: "Red & Yellow Rim", hex: "#B8422E", trimHex: "#E0B341" },
      { id: "grey", label: "Natural Concrete Grey", hex: "#969A9C", trimHex: "#B5B8B9" },
      { id: "ivory", label: "Ivory Primer", hex: "#DDD8CD", trimHex: "#C64B2B" },
    ],
    note: "Exact scalloped rim detail and proportions are shown in the real photograph.",
  },
  {
    id: "rectangular",
    categoryName: "Rectangular Planters",
    title: "Rectangular Trough Planter",
    subtitle: "Approximate 3D preview for walkway and terrace troughs.",
    productSlug: "rectangular-cement-trough-planter",
    realPhotoUrl: "/images/products/rectangular-trough-planters-red-row.webp",
    realPhotoAlt: "Row of red rectangular cement trough planters",
    finishes: [
      { id: "terracotta", label: "Terracotta Red", hex: "#B54832" },
      { id: "grey", label: "Natural Grey", hex: "#9A9D9E" },
      { id: "charcoal", label: "Dark Grey", hex: "#4D5156" },
    ],
    note: "Confirm available lengths, widths, and stock directly with S.K. Gharat.",
  },
  {
    id: "bench",
    categoryName: "RCC Garden Benches",
    title: "Slatted Precast RCC Garden Bench",
    subtitle: "Approximate 3D preview in red, blue, or natural concrete.",
    productSlug: "slatted-precast-rcc-garden-bench",
    realPhotoUrl: "/images/products/rcc-garden-benches-slatted-red-pair.webp",
    realPhotoAlt: "Pair of red-painted slatted RCC garden benches",
    finishes: [
      { id: "red", label: "Red Painted", hex: "#B83D2D", trimHex: "#CFCAC0" },
      { id: "blue", label: "Blue Painted", hex: "#2E6299", trimHex: "#CFCAC0" },
      { id: "grey", label: "Unpainted Grey", hex: "#9B9FA2", trimHex: "#878B8E" },
    ],
    note: "Check seating comfort, finish quality, and ready stock by visiting our yard.",
  },
  {
    id: "wall",
    categoryName: "RCC Compound Walls",
    title: "Interactive Compound Wall Preview",
    subtitle: "Switch between plain and decorative panel bays.",
    productSlug: "decorative-floral-woven-rcc-compound-wall",
    realPhotoUrl:
      "/images/products/rcc-compound-wall-decorative-floral-woven.webp",
    realPhotoAlt: "Precast RCC compound wall style reference",
    finishes: [
      { id: "grey", label: "Natural Grey", hex: "#989C9E", trimHex: "#7E8285" },
      { id: "white-blue", label: "White & Blue Finish", hex: "#DBDCD8", trimHex: "#3C6E9C" },
      { id: "light-grey", label: "Light Grey Painted", hex: "#B8BCBE", trimHex: "#8B8F93" },
    ],
    note: "Illustrative visualization only — not a structural engineering design. Final panel specs are confirmed in person.",
  },
  {
    id: "chamber",
    categoryName: "RCC Chamber Covers",
    title: "RCC Chamber Cover",
    subtitle: "Approximate 3D preview with textured top and lift pockets.",
    productSlug: "precast-rcc-chamber-covers-diamond-motif",
    realPhotoUrl: "/images/products/rcc-chamber-covers-diamond-motif-stack.webp",
    realPhotoAlt: "Stack of grey rectangular RCC chamber covers",
    finishes: [
      { id: "grey", label: "Natural Concrete Grey", hex: "#8E9295", trimHex: "#6D7175" },
      { id: "dark", label: "Weathered Grey", hex: "#767A7D", trimHex: "#5B5F62" },
    ],
    note: "Inspect thickness, edges, and lifting pockets in person before purchase.",
  },
  {
    id: "jali",
    categoryName: "Cement Jali Panels",
    title: "Geometric X-Pattern Cement Jali",
    subtitle: "Approximate 3D preview showing airflow openings.",
    productSlug: "geometric-x-pattern-cement-jali-panel",
    realPhotoUrl: "/images/products/cement-jali-panels-geometric-x-pattern.webp",
    realPhotoAlt: "Stack of grey geometric X-pattern cement jali panels",
    finishes: [
      { id: "grey", label: "Natural Grey", hex: "#9B9FA2" },
      { id: "ivory", label: "Off-White Primer", hex: "#DDD9D0" },
      { id: "terracotta", label: "Terracotta Tint", hex: "#B54832" },
    ],
    note: "Real surface texture and exact opening size are best confirmed at our shop.",
  },
];
