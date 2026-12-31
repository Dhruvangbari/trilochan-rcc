import type { DimensionFieldKey } from "@/lib/utils/units";

export type ShowroomModelKind =
  | "spiral-pot"
  | "round-pot"
  | "pedestal"
  | "fluted-planter"
  | "bowl"
  | "square-pot"
  | "rectangular"
  | "bench"
  | "bench-armrest"
  | "wall-plain"
  | "wall-decorative"
  | "chamber"
  | "jali";

export type ShowroomEnvironment =
  | "white-studio"
  | "dark-studio"
  | "garden"
  | "courtyard"
  | "industrial";

export type InspectionMode =
  | "realistic"
  | "measurements"
  | "material"
  | "wireframe"
  | "exploded"
  | "compare"
  | "photo";

export type CameraPreset =
  | "isometric"
  | "front"
  | "rear"
  | "left"
  | "right"
  | "top";

export interface ShowroomFinish {
  id: string;
  label: string;
  hex: string;
  trimHex?: string;
}

export interface ShowroomHotspot {
  id: string;
  title: string;
  description: string;
  position: [number, number, number];
}

export interface ShowroomItem {
  id: ShowroomModelKind;
  categoryName: string;
  title: string;
  subtitle: string;
  productSlug: string;
  realPhotoUrl: string;
  realPhotoAlt: string;
  nominalHeightM: number; // scene height used solely for unscaled framing
  nominalWidthM: number;
  nominalDepthM: number;
  supportsExploded: boolean;
  applicableDimensions: DimensionFieldKey[];
  finishes: ShowroomFinish[];
  defaultHotspots: ShowroomHotspot[];
  note: string;
}

export const SHOWROOM_ENVIRONMENTS: Array<{
  id: ShowroomEnvironment;
  label: string;
  illustrative: boolean;
  bg: string;
  floorColor: string;
  floorRoughness: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  keyLightColor: string;
  keyIntensity: number;
  rimLightColor: string;
  rimIntensity: number;
  shadowOpacity: number;
  darkText: boolean;
}> = [
  {
    id: "white-studio",
    label: "White Studio",
    illustrative: false,
    bg: "#F4F3EF",
    floorColor: "#E8E6E0",
    floorRoughness: 0.92,
    hemiSky: "#FFFFFF",
    hemiGround: "#C9C5BC",
    hemiIntensity: 0.95,
    keyLightColor: "#FFF9F2",
    keyIntensity: 2.0,
    rimLightColor: "#DCE8F7",
    rimIntensity: 0.85,
    shadowOpacity: 0.34,
    darkText: true,
  },
  {
    id: "dark-studio",
    label: "Dark Studio",
    illustrative: false,
    bg: "#191C21",
    floorColor: "#23272E",
    floorRoughness: 0.78,
    hemiSky: "#D8E0EA",
    hemiGround: "#15171A",
    hemiIntensity: 0.55,
    keyLightColor: "#FFF2DF",
    keyIntensity: 2.4,
    rimLightColor: "#9AC2F2",
    rimIntensity: 1.25,
    shadowOpacity: 0.55,
    darkText: false,
  },
  {
    id: "garden",
    label: "Outdoor Garden (Illustrative)",
    illustrative: true,
    bg: "#DCE7DB",
    floorColor: "#6A8259",
    floorRoughness: 0.98,
    hemiSky: "#E8F4FF",
    hemiGround: "#5D6B4F",
    hemiIntensity: 1.05,
    keyLightColor: "#FFF9E2",
    keyIntensity: 2.25,
    rimLightColor: "#CFE4D8",
    rimIntensity: 0.65,
    shadowOpacity: 0.4,
    darkText: true,
  },
  {
    id: "courtyard",
    label: "Courtyard (Illustrative)",
    illustrative: true,
    bg: "#EAE0D5",
    floorColor: "#BCB1A3",
    floorRoughness: 0.9,
    hemiSky: "#FFF6EA",
    hemiGround: "#8E8173",
    hemiIntensity: 0.95,
    keyLightColor: "#FFEBD1",
    keyIntensity: 2.2,
    rimLightColor: "#D8E3EF",
    rimIntensity: 0.7,
    shadowOpacity: 0.42,
    darkText: true,
  },
  {
    id: "industrial",
    label: "Industrial (Illustrative)",
    illustrative: true,
    bg: "#D3D7DC",
    floorColor: "#7E848B",
    floorRoughness: 0.94,
    hemiSky: "#EDF3FA",
    hemiGround: "#565B60",
    hemiIntensity: 0.9,
    keyLightColor: "#F6FAFF",
    keyIntensity: 2.0,
    rimLightColor: "#C8D5E6",
    rimIntensity: 0.8,
    shadowOpacity: 0.45,
    darkText: true,
  },
];

export const SHOWROOM_ITEMS: ShowroomItem[] = [
  {
    id: "spiral-pot",
    categoryName: "Cement Pots",
    title: "Spiral Cement Pot",
    subtitle: "Procedural preview with helical ribs and hollow interior.",
    productSlug: "spiral-and-fluted-red-cement-pots",
    realPhotoUrl: "/images/products/cement-pots-spiral-and-fluted-red-set.webp",
    realPhotoAlt: "Terracotta-red spiral and fluted cement pots",
    nominalHeightM: 0.56,
    nominalWidthM: 0.52,
    nominalDepthM: 0.52,
    supportsExploded: false,
    applicableDimensions: ["height_cm", "diameter_cm", "inner_diameter_cm", "base_diameter_cm", "wall_thickness_cm"],
    finishes: [
      { id: "terracotta", label: "Terracotta Red", hex: "#B84933" },
      { id: "grey", label: "Natural Grey Cement", hex: "#94989B" },
      { id: "white", label: "Off-White Primer", hex: "#DAD6CE" },
    ],
    defaultHotspots: [
      { id: "rim", title: "Rolled Top Rim", description: "Thickened rim profile inspired by yard pots. Confirm exact edge finish in person.", position: [0.24, 0.52, 0.08] },
      { id: "interior", title: "Hollow Interior & Base Hole", description: "Deep planting cavity with bottom drainage hint. Exact depth confirmed on enquiry.", position: [0, 0.46, 0] },
      { id: "spiral", title: "Helical Ribbed Exterior", description: "Illustrative spiral texture modeled from the yard photograph.", position: [-0.22, 0.28, 0.16] },
    ],
    note: "Actual spiral relief, pot sizes, and painted shades are best inspected at our Boisar East shop.",
  },
  {
    id: "round-pot",
    categoryName: "Cement Pots",
    title: "Round Ribbed Cement Pot",
    subtitle: "Procedural preview with horizontal banding and tapered foot.",
    productSlug: "round-ribbed-cement-pot-forms",
    realPhotoUrl: "/images/products/round-ribbed-cement-pot-forms-red.webp",
    realPhotoAlt: "Round ribbed cement pot forms in terracotta red",
    nominalHeightM: 0.52,
    nominalWidthM: 0.54,
    nominalDepthM: 0.54,
    supportsExploded: false,
    applicableDimensions: ["height_cm", "diameter_cm", "inner_diameter_cm", "base_diameter_cm", "wall_thickness_cm"],
    finishes: [
      { id: "terracotta", label: "Terracotta Red", hex: "#B64731" },
      { id: "grey", label: "Natural Grey Cement", hex: "#969A9D" },
      { id: "ivory", label: "Unpainted Ivory", hex: "#D7D2C9" },
    ],
    defaultHotspots: [
      { id: "rim", title: "Rounded Lip Rim", description: "Reinforced upper band to resist chipping during normal handling.", position: [0.25, 0.49, 0.04] },
      { id: "ribs", title: "Horizontal Bands", description: "Illustrative raised ribs reflecting our round pot display.", position: [-0.23, 0.28, 0.12] },
    ],
    note: "Illustrative approximation — confirm actual rib pattern and diameters in person.",
  },
  {
    id: "pedestal",
    categoryName: "Decorative Pedestal Planters",
    title: "Decorative Pedestal Urn Planter",
    subtitle: "Multi-part procedural urn with square plinth, column, and rim band.",
    productSlug: "scalloped-fluted-pedestal-urn-planter",
    realPhotoUrl: "/images/products/decorative-pedestal-urn-planter-red-yellow-closeup.webp",
    realPhotoAlt: "Red and yellow decorative pedestal urn planter",
    nominalHeightM: 0.94,
    nominalWidthM: 0.54,
    nominalDepthM: 0.54,
    supportsExploded: true,
    applicableDimensions: ["height_cm", "diameter_cm", "inner_diameter_cm", "base_diameter_cm", "wall_thickness_cm"],
    finishes: [
      { id: "red-yellow", label: "Red & Yellow Rim", hex: "#BA432F", trimHex: "#E3B842" },
      { id: "grey", label: "Natural Grey Cement", hex: "#95989B", trimHex: "#B5B9BC" },
      { id: "ivory-terracotta", label: "Ivory & Terracotta", hex: "#DED8CD", trimHex: "#B84A32" },
    ],
    defaultHotspots: [
      { id: "urn-rim", title: "Painted Scalloped Rim", description: "Distinctive contrasting rim tone shown in yard photos.", position: [0.25, 0.9, 0.05] },
      { id: "bowl", title: "Hollow Urn Basin", description: "Fluted decorative bowl shaped for entrance and garden displays.", position: [0, 0.82, 0] },
      { id: "base", title: "Stepped Pedestal Base", description: "Square plinth and waisted collar shown as separate exploded parts.", position: [0.22, 0.14, 0.22] },
    ],
    note: "Exploded view separates illustrative base, column, and bowl pieces only — confirm actual casting assembly in person.",
  },
  {
    id: "fluted-planter",
    categoryName: "Decorative Pedestal Planters",
    title: "Fluted Chalice Planter",
    subtitle: "Procedural fluted goblet planter with scalloped top edge.",
    productSlug: "pedestal-chalice-planters-red-yellow",
    realPhotoUrl: "/images/products/pedestal-chalice-planters-red-yellow-trio.webp",
    realPhotoAlt: "Trio of red and yellow fluted chalice planters",
    nominalHeightM: 0.86,
    nominalWidthM: 0.48,
    nominalDepthM: 0.48,
    supportsExploded: true,
    applicableDimensions: ["height_cm", "diameter_cm", "inner_diameter_cm", "base_diameter_cm"],
    finishes: [
      { id: "red-yellow", label: "Red & Yellow Accent", hex: "#B7432E", trimHex: "#E4BA44" },
      { id: "terracotta", label: "Terracotta Red", hex: "#B54832", trimHex: "#A43D29" },
      { id: "grey", label: "Natural Grey Cement", hex: "#93979A", trimHex: "#7E8285" },
    ],
    defaultHotspots: [
      { id: "flutes", title: "Vertical Flutes", description: "Repeating radial ribs along the outer chalice body.", position: [0.21, 0.62, 0.1] },
      { id: "collar", title: "Pedestal Collar", description: "Painted accent ring separating base and fluted stem.", position: [-0.14, 0.26, 0.14] },
    ],
    note: "Verify exact height, finish colors, and current stock at our Boisar East yard.",
  },
  {
    id: "bowl",
    categoryName: "Bowl Planters",
    title: "Wide Bowl Planter",
    subtitle: "Low-profile hollow concrete bowl for shallow plantings.",
    productSlug: "wide-shallow-red-bowl-planter",
    realPhotoUrl: "/images/products/bowl-planter-wide-shallow-red.webp",
    realPhotoAlt: "Wide shallow red cement bowl planter",
    nominalHeightM: 0.28,
    nominalWidthM: 0.64,
    nominalDepthM: 0.64,
    supportsExploded: false,
    applicableDimensions: ["height_cm", "diameter_cm", "inner_diameter_cm", "base_diameter_cm", "wall_thickness_cm"],
    finishes: [
      { id: "terracotta", label: "Terracotta Red", hex: "#B94731" },
      { id: "grey", label: "Natural Grey", hex: "#969A9C" },
      { id: "ivory", label: "Off-White", hex: "#DCD7CE" },
    ],
    defaultHotspots: [
      { id: "lip", title: "Chamfered Bowl Rim", description: "Wide rounded lip inspired by the shallow red bowl photo.", position: [0.29, 0.26, 0.06] },
      { id: "cavity", title: "Shallow Basin", description: "Open circular interior for succulents or decorative water/lotus setups (confirm sealing before water use).", position: [0, 0.18, 0] },
    ],
    note: "Confirm basin depth and suitability for water or soil planting directly with S.K. Gharat.",
  },
  {
    id: "square-pot",
    categoryName: "Square & Rectangular Planters",
    title: "Square Tapered Cement Pot",
    subtitle: "Hollow beveled square planter with stepped base pad.",
    productSlug: "square-tapered-cement-planters",
    realPhotoUrl: "/images/products/square-tapered-planters-with-pedestal-urn-red.webp",
    realPhotoAlt: "Square tapered red cement planters",
    nominalHeightM: 0.5,
    nominalWidthM: 0.48,
    nominalDepthM: 0.48,
    supportsExploded: false,
    applicableDimensions: ["height_cm", "width_cm", "depth_cm", "wall_thickness_cm"],
    finishes: [
      { id: "terracotta", label: "Terracotta Red", hex: "#B54832" },
      { id: "white", label: "White Painted", hex: "#DEDCD6" },
      { id: "grey", label: "Natural Grey", hex: "#94989B" },
    ],
    defaultHotspots: [
      { id: "wall", title: "Hollow Side Walls", description: "Tapered outer shell enclosing a recessed inner planting cavity.", position: [0.22, 0.36, 0.2] },
      { id: "foot", title: "Raised Base Pad", description: "Slightly recessed lower plinth for visual balance.", position: [-0.18, 0.06, 0.18] },
    ],
    note: "Actual taper angle, corner radius, and heights vary — inspect in person at our shop.",
  },
  {
    id: "rectangular",
    categoryName: "Square & Rectangular Planters",
    title: "Rectangular Trough Planter",
    subtitle: "Hollow double-walled trough with overhanging rim lip.",
    productSlug: "rectangular-cement-trough-planter",
    realPhotoUrl: "/images/products/rectangular-trough-planters-red-row.webp",
    realPhotoAlt: "Row of red rectangular cement trough planters",
    nominalHeightM: 0.44,
    nominalWidthM: 1.06,
    nominalDepthM: 0.42,
    supportsExploded: false,
    applicableDimensions: ["height_cm", "width_cm", "depth_cm", "wall_thickness_cm"],
    finishes: [
      { id: "terracotta", label: "Terracotta Red", hex: "#B54832" },
      { id: "grey", label: "Natural Grey", hex: "#969A9C" },
      { id: "charcoal", label: "Dark Grey", hex: "#4D5156" },
    ],
    defaultHotspots: [
      { id: "cavity", title: "Hollow Trough Interior", description: "Full rectangular recessed planting channel (no solid fake block).", position: [0, 0.36, 0] },
      { id: "rim", title: "Overhanging Rim Lip", description: "Beveled top perimeter collar visible across the yard row.", position: [0.48, 0.42, 0.12] },
    ],
    note: "Confirm available trough lengths and widths directly with S.K. Gharat.",
  },
  {
    id: "bench",
    categoryName: "RCC Garden Benches",
    title: "Slatted RCC Garden Bench",
    subtitle: "Multi-part bench with curved concrete supports and 5 slats.",
    productSlug: "slatted-precast-rcc-garden-bench",
    realPhotoUrl: "/images/products/rcc-garden-benches-slatted-red-pair.webp",
    realPhotoAlt: "Pair of red-painted slatted RCC garden benches",
    nominalHeightM: 0.86,
    nominalWidthM: 1.56,
    nominalDepthM: 0.58,
    supportsExploded: true,
    applicableDimensions: ["height_cm", "width_cm", "depth_cm", "seat_height_cm", "seat_depth_cm"],
    finishes: [
      { id: "red", label: "Red Painted", hex: "#B83D2D", trimHex: "#CFCAC0" },
      { id: "blue", label: "Blue Painted", hex: "#2E6299", trimHex: "#CFCAC0" },
      { id: "grey", label: "Unpainted Grey", hex: "#9B9FA2", trimHex: "#878B8E" },
    ],
    defaultHotspots: [
      { id: "seat", title: "Slatted Seating Area", description: "Three horizontal seat slats angled slightly for drainage and comfort.", position: [0, 0.48, 0.14] },
      { id: "leg", title: "Precast Side Support", description: "Heavy molded RCC legs shown separated in Exploded View.", position: [0.68, 0.32, 0.08] },
    ],
    note: "Exploded view separates slats from side supports for inspection only. Inspect real seating comfort in person.",
  },
  {
    id: "bench-armrest",
    categoryName: "RCC Garden Benches",
    title: "RCC Bench with Armrests",
    subtitle: "Slatted garden bench variant with curved concrete armrests.",
    productSlug: "slatted-rcc-garden-bench-blue",
    realPhotoUrl: "/images/products/rcc-garden-bench-slatted-blue.webp",
    realPhotoAlt: "Blue-painted slatted RCC garden bench",
    nominalHeightM: 0.86,
    nominalWidthM: 1.56,
    nominalDepthM: 0.6,
    supportsExploded: true,
    applicableDimensions: ["height_cm", "width_cm", "depth_cm", "seat_height_cm", "seat_depth_cm"],
    finishes: [
      { id: "blue", label: "Blue Painted", hex: "#2E6299", trimHex: "#D1CCC2" },
      { id: "red", label: "Red Painted", hex: "#B83D2D", trimHex: "#D1CCC2" },
      { id: "grey", label: "Natural Concrete Grey", hex: "#989C9F", trimHex: "#84888B" },
    ],
    defaultHotspots: [
      { id: "arm", title: "Concrete Armrest Frame", description: "Optional armrest contour — confirm current mold availability on enquiry.", position: [-0.71, 0.62, 0.12] },
      { id: "back", title: "Angled Backrest Slats", description: "Two precast backrest slats fixed into the side supports.", position: [0, 0.72, -0.18] },
    ],
    note: "Verify whether armrest molds are currently in stock before ordering.",
  },
  {
    id: "wall-plain",
    categoryName: "RCC Compound Walls",
    title: "Plain RCC Compound Wall",
    subtitle: "Slotted H-pillars and stacked chamfered concrete planks.",
    productSlug: "plain-horizontal-precast-rcc-compound-wall",
    realPhotoUrl: "/images/products/rcc-compound-wall-horizontal-grey-planks.webp",
    realPhotoAlt: "Plain grey horizontal precast RCC compound wall planks",
    nominalHeightM: 1.82,
    nominalWidthM: 3.1,
    nominalDepthM: 0.2,
    supportsExploded: true,
    applicableDimensions: ["height_cm", "width_cm", "panel_height_cm", "panel_width_cm", "wall_thickness_cm"],
    finishes: [
      { id: "grey", label: "Natural Grey Cement", hex: "#969A9D", trimHex: "#7A7E82" },
      { id: "light-grey", label: "Light Grey Painted", hex: "#B8BCBE", trimHex: "#888C90" },
    ],
    defaultHotspots: [
      { id: "pillar", title: "Slotted H-Pillar", description: "Vertical concrete column holding horizontal planks in side grooves.", position: [0, 1.0, 0.05] },
      { id: "plank", title: "Horizontal Wall Panel", description: "Stacked chamfered plank bays separated cleanly in Exploded View.", position: [0.78, 0.72, 0.04] },
    ],
    note: "Illustrative visual preview only — not a structural engineering design or foundation plan.",
  },
  {
    id: "wall-decorative",
    categoryName: "RCC Compound Walls",
    title: "Decorative RCC Compound Wall",
    subtitle: "Patterned boundary wall panels with coping arch cap.",
    productSlug: "decorative-floral-woven-rcc-compound-wall",
    realPhotoUrl: "/images/products/rcc-compound-wall-decorative-floral-woven.webp",
    realPhotoAlt: "Decorative woven floral precast RCC compound wall",
    nominalHeightM: 1.86,
    nominalWidthM: 3.1,
    nominalDepthM: 0.22,
    supportsExploded: true,
    applicableDimensions: ["height_cm", "width_cm", "panel_height_cm", "panel_width_cm", "wall_thickness_cm"],
    finishes: [
      { id: "grey", label: "Natural Grey Cement", hex: "#989C9E", trimHex: "#7A7E82" },
      { id: "white-blue", label: "White & Blue Finish", hex: "#DFDFDA", trimHex: "#386B9A" },
    ],
    defaultHotspots: [
      { id: "coping", title: "Decorative Top Coping", description: "Patterned upper cap strip modeled from decorative wall photos.", position: [-0.75, 1.72, 0.04] },
      { id: "relief", title: "Embossed Panel Face", description: "Illustrative woven grid relief panels — confirm real mold design at yard.", position: [0.75, 0.85, 0.04] },
    ],
    note: "Illustrative visualization only — confirm exact panel designs, heights, and rates directly with S.K. Gharat.",
  },
  {
    id: "chamber",
    categoryName: "RCC Chamber Covers",
    title: "RCC Chamber Cover",
    subtitle: "Chamfered slab with recessed diamond border and lifting pockets.",
    productSlug: "precast-rcc-chamber-covers-diamond-motif",
    realPhotoUrl: "/images/products/rcc-chamber-cover-rectangular-diamond-single.webp",
    realPhotoAlt: "Single grey rectangular RCC chamber cover with diamond motif",
    nominalHeightM: 0.14,
    nominalWidthM: 0.92,
    nominalDepthM: 0.92,
    supportsExploded: false,
    applicableDimensions: ["height_cm", "width_cm", "depth_cm", "wall_thickness_cm"],
    finishes: [
      { id: "grey", label: "Natural Concrete Grey", hex: "#8E9295", trimHex: "#6D7175" },
      { id: "dark", label: "Weathered Grey", hex: "#767A7D", trimHex: "#5B5F62" },
    ],
    defaultHotspots: [
      { id: "lift-hole", title: "Lifting Hook Pockets", description: "Twin recessed pockets allowing handling hooks during installation.", position: [0.34, 0.14, 0] },
      { id: "grip", title: "Textured Top Surface", description: "Diamond-patterned slip-resistant upper face inspired by yard photos.", position: [0, 0.14, 0] },
    ],
    note: "Load ratings are never estimated from photos — confirm thickness and intended usage in person.",
  },
  {
    id: "jali",
    categoryName: "Cement Jali Panels",
    title: "Geometric X-Pattern Cement Jali",
    subtitle: "Clean extruded ventilation frame with crisp X-lattice openings.",
    productSlug: "geometric-x-pattern-cement-jali-panel",
    realPhotoUrl: "/images/products/cement-jali-panels-geometric-x-pattern.webp",
    realPhotoAlt: "Stack of grey geometric X-pattern cement jali panels",
    nominalHeightM: 0.66,
    nominalWidthM: 0.66,
    nominalDepthM: 0.1,
    supportsExploded: false,
    applicableDimensions: ["height_cm", "width_cm", "depth_cm", "wall_thickness_cm"],
    finishes: [
      { id: "grey", label: "Natural Grey Cement", hex: "#989C9F" },
      { id: "ivory", label: "Off-White Primer", hex: "#DFDBD2" },
      { id: "terracotta", label: "Terracotta Tint", hex: "#B54832" },
    ],
    defaultHotspots: [
      { id: "frame", title: "Extruded Outer Frame", description: "Beveled perimeter border modeled with true through-cut openings.", position: [0.3, 0.6, 0.05] },
      { id: "opening", title: "Airflow Cutouts", description: "Crisp X-pattern triangular ventilation openings.", position: [0, 0.34, 0.04] },
    ],
    note: "Confirm exact square dimensions, block thickness, and edge finish at our Boisar East yard.",
  },
];
