import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const alt = "TobaOS | Gilbert Gada Nathanael Purba";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "center",
          padding: "80px",
          backgroundColor: "#1d2021",
          color: "#ebdbb2",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 32 }}>
          <div
            style={{
              width: 16,
              height: 16,
              borderRadius: "50%",
              backgroundColor: "#fe8019",
            }}
          />
          <div style={{ fontSize: 28, color: "#a89984" }}>TobaOS</div>
        </div>
        <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.2 }}>{profile.name}</div>
        <div style={{ fontSize: 32, color: "#fe8019", marginTop: 16 }}>{profile.role}</div>
        <div style={{ fontSize: 24, color: "#a89984", marginTop: 24, maxWidth: 900 }}>{profile.summary}</div>
      </div>
    ),
    { ...size },
  );
}
