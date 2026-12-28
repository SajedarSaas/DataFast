import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "180px",
          height: "180px",
          background: "#e16540",
          borderRadius: "40px",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          gap: "16px",
          paddingBottom: "38px",
        }}
      >
        <div
          style={{
            width: "24px",
            height: "52px",
            background: "#ffffff",
            borderRadius: "6px",
          }}
        />
        <div
          style={{
            width: "24px",
            height: "80px",
            background: "#ffffff",
            borderRadius: "6px",
          }}
        />
        <div
          style={{
            width: "24px",
            height: "104px",
            background: "#ffffff",
            borderRadius: "6px",
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  );
}
