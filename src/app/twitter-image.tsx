import { ImageResponse } from "next/og";

export const alt = "NaafaHisab - Revenue-First Web Analytics for Founders";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function TwitterImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          background: "linear-gradient(135deg, #111827 0%, #1f2937 65%, #374151 100%)",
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
          <div style={{ fontSize: "34px", fontWeight: 700, color: "#ffffff", letterSpacing: "-0.02em" }}>
            NaafaHisab
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "980px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              color: "#ffffff",
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            }}
          >
            Know Which Channels Bring Paying Customers
          </div>
          <div style={{ fontSize: "28px", color: "#d1d5db", lineHeight: 1.35 }}>
            Lightweight &lt;5KB script, cookieless GDPR mode, AI bot tracking, REST API, CLI, and MCP server.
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
                background: "rgba(255,255,255,0.08)",
                color: "#f9fafb",
                border: "1px solid rgba(255,255,255,0.2)",
                padding: "11px 20px",
                borderRadius: "12px",
                fontSize: "20px",
                fontWeight: 600,
              }}
            >
              14-Day Free Trial
            </div>
          </div>
          <div style={{ fontSize: "20px", color: "#9ca3af", fontWeight: 600 }}>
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
