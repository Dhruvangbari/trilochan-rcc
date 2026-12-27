import { ImageResponse } from "next/og";
import { getProductBySlug } from "@/services/data-service";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function ProductOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  const title = product?.name || "Trilochan RCC Product";
  const category = product?.category?.name || "Cement & RCC Products";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FFFFFF",
          color: "#181A1F",
          padding: "72px",
          fontFamily: "sans-serif",
          borderTop: "14px solid #C64B2B",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{ width: "18px", height: "18px", backgroundColor: "#C64B2B" }} />
          <span style={{ fontSize: "24px", fontWeight: 700, letterSpacing: "0.06em" }}>
            TRILOCHAN RCC · BOISAR EAST
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "24px", color: "#AE3F22", fontWeight: 600 }}>
            {category}
          </div>
          <div style={{ fontSize: "62px", fontWeight: 700, lineHeight: 1.08, maxWidth: "960px" }}>
            {title}
          </div>
          <div style={{ fontSize: "26px", color: "#4B5563" }}>
            Request a quote directly on WhatsApp or call +91 9503920884
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "2px solid #DCDFE5",
            paddingTop: "22px",
            fontSize: "22px",
            color: "#4B5563",
          }}
        >
          <span>S.K. Gharat · +91 9503920884</span>
          <span>Boisar East, Chilhar Road, Palghar</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
