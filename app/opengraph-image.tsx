import { ImageResponse } from "next/og"

export const alt = "CleanHaus Home Services: house cleaning with up-front pricing"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "linear-gradient(135deg, #1f3a5f 0%, #14263f 100%)",
          color: "#ffffff",
        }}
      >
        <div style={{ fontSize: 40, opacity: 0.85 }}>cleanhaushomeservices.com</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 92, fontWeight: 700, lineHeight: 1.05 }}>CleanHaus Home Services</div>
          <div style={{ fontSize: 44, marginTop: 24, color: "#cfe0f5" }}>
            Home cleaning with the price up front. Request a free walkthrough.
          </div>
        </div>
      </div>
    ),
    size
  )
}
