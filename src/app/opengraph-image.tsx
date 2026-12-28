import { ImageResponse } from "next/og";

export const alt = "NaafaHisab - Revenue-First Web Analytics for Founders";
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
          width: "1200px",
          height: "630px",
          background: "linear-gradient(135deg, #fdf1ed 0%, #ffffff 55%, #fef6f3 100%)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          fontFamily: "sans-serif",
          borderTop: "10px solid #e16540",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              background: "#e16540",
              borderRadius: "14px",
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              gap: "5px",
              paddingBottom: "12px",
            }}
          >
            <div style={{ width: "8px", height: "16px", background: "#ffffff", borderRadius: "2px" }} />
            <div style={{ width: "8px", height: "24px", background: "#ffffff", borderRadius: "2px" }} />
            <div style={{ width: "8px", height: "32px", background: "#ffffff", borderRadius: "2px" }} />
          </div>
          <div style={{ fontSize: "34px", fontWeight: 700, color: "#111827", letterSpacing: "-0.02em" }}>
            NaafaHisab
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "980px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              color: "#111827",
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Revenue-First Web Analytics for Founders
          </div>
          <div style={{ fontSize: "28px", color: "#4b5563", lineHeight: 1.35 }}>
            Attribute Stripe, LemonSqueezy, Polar, and Shopify payments directly to the channels that drive paying customers.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: "14px" }}>
            <div
              style={{
                background: "#e16540",
                color: "#ffffff",
                padding: "12px 22px",
                borderRadius: "12px",
                fontSize: "20px",
                fontWeight: 600,
              }}
            >
              nafahisab.sajedar.com
            </div>
            <div
              style={{
                background: "#ffffff",
                color: "#374151",
                border: "2px solid #e5e7eb",
                padding: "10px 20px",
                borderRadius: "12px",
                fontSize: "20px",
                fontWeight: 600,
              }}
            >
              Starter $9/mo | Growth $19/mo
            </div>
          </div>
          <div style={{ fontSize: "20px", color: "#6b7280", fontWeight: 600 }}>
            Part of Sajedar.com
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
