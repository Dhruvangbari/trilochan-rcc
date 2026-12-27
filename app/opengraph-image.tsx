import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#17191C",
          color: "#F4F2ED",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "24px",
              height: "24px",
              backgroundColor: "#C64B2B",
            }}
          />
          <span style={{ fontSize: "26px", letterSpacing: "0.18em" }}>
            TRILOCHAN RCC
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 700,
              lineHeight: 1.05,
              maxWidth: "900px",
            }}
          >
            Precision in Concrete. Strength in Every Detail.
          </div>
          <div style={{ fontSize: "24px", color: "#9A9EA3" }}>
            Cement, RCC &amp; Precast Concrete Products · Boisar East, Palghar,
            Maharashtra
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid #30343B",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#9A9EA3",
          }}
        >
          <span>S.K. Gharat · +91 9503920884</span>
          <span>Boisar East · Chilhar Road</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
